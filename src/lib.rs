use serde::{Deserialize, Serialize};
use worker::*;

#[derive(Serialize, Deserialize)]
struct WishItem {
id: i64,
country: String,
text: String,
warmth_count: i64,
is_premium: i64,
}

#[derive(Serialize)]
struct GetResponse {
country: String,
wishes: Vec<WishItem>,
}

#[derive(Deserialize)]
struct PostPayload {
action: String,
text: Option<String>,
guest_id: Option<String>,
id: Option<i64>,
}

fn now_sec() -> i64 {
(Date::now().as_millis() / 1000) as i64
}

#[event(fetch)]
async fn main(req: Request, env: Env, _ctx: Context) -> Result<Response> {
let url = req.url()?;
if url.path() == "/api/wishes" {
let country = req
.cf()
.and_then(|cf| cf.country())
.unwrap_or_else(|| "GL".to_string());
let db = env.d1("DB")?;

match req.method() {
Method::Get => {
let now = now_sec();
let stmt = db.prepare(
"SELECT id, country, text, warmth_count, is_premium
FROM wishes WHERE expires_at > ?1
ORDER BY is_premium DESC, id DESC LIMIT 20",
);
let results: Vec<WishItem> = stmt.bind(&[now.into()])?.all().await?.results()?;
return Response::from_json(&GetResponse { country, wishes: results });
}
Method::Post => {
let mut req_mut = req;
let payload: PostPayload = match req_mut.json().await {
Ok(p) => p,
Err(_) => return Response::error("Invalid JSON", 400),
};

// 1) 직접 입력한 '바라는 것' 공유 등록 (10분 = 600초 유지)
if payload.action == "create" {
let raw = payload.text.unwrap_or_default();
let text: String = raw.trim().chars().take(24).collect();
if text.is_empty() {
return Response::error("Empty text", 400);
}
let guest_id: String = payload
.guest_id
.unwrap_or_else(|| "anon".to_string())
.chars()
.take(24)
.collect();
let now = now_sec();
let expires_at = now + 600;

let stmt = db.prepare(
"INSERT INTO wishes (guest_id, country, text, created_at, expires_at)
VALUES (?1, ?2, ?3, ?4, ?5)",
);
stmt.bind(&[
guest_id.into(),
country.clone().into(),
text.into(),
now.into(),
expires_at.into(),
 ])?
.run()
.await?;

return Response::from_json(&serde_json::json!({
"success": true,
"country": country
}));
}

// 2) 타인의 '바라는 것' 응원 (+1 & 10분 자동 연장)
if payload.action == "warm" {
if let Some(target_id) = payload.id {
let new_expire = now_sec() + 600;
let stmt = db.prepare(
"UPDATE wishes SET warmth_count = warmth_count + 1, expires_at = ?1 WHERE id = ?2",
);
stmt.bind(&[new_expire.into(), target_id.into()])?.run().await?;
return Response::from_json(&serde_json::json!({ "success": true }));
}
}

return Response::error("Bad Request", 400);
}
_ => return Response::error("Method Not Allowed", 405),
}
}

env.assets("ASSETS")?.fetch_request(req).await
}
