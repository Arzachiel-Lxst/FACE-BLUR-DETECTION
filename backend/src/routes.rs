use axum::{routing::{get}, Router, response::IntoResponse};
use axum::Json;
use serde_json::json;
use crate::errors::AppError;

pub fn api_router() -> Router {
    Router::new()
        .route("/api/health", get(health))
}

async fn health() -> Json<serde_json::Value> {
    Json(json!({"status":"ok"}))
}

// Convert errors -> JSON automatically
impl IntoResponse for AppError {
    fn into_response(self) -> axum::response::Response {
        let body = Json(json!({"success": false, "error": self.to_string()}));
        body.into_response()
    }
}
