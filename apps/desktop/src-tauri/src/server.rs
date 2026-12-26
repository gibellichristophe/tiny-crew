use axum::{Json, Router, http::StatusCode, routing::post};
use serde_json::Value;
use tokio::net::TcpListener;

const HOST: &str = "127.0.0.1";
const PORT: u16 = 47821;

/// Starts the local server and keeps it running until the app closes.
pub async fn start() -> std::io::Result<()> {
    let listener = TcpListener::bind((HOST, PORT)).await?;
    println!("Local server listening on http://{HOST}:{PORT}");
    axum::serve(listener, router()).await
}

fn router() -> Router {
    Router::new().route("/hooks/claude-code", post(receive_claude_code_hook))
}

async fn receive_claude_code_hook(Json(payload): Json<Value>) -> StatusCode {
    println!("Claude Code hook: {}", payload["hook_event_name"]);
    StatusCode::OK
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{body::Body, http::Request};
    use tower::ServiceExt;

    async fn post_hook(body: &'static str) -> StatusCode {
        let request = Request::post("/hooks/claude-code")
            .header("content-type", "application/json")
            .body(Body::from(body))
            .unwrap();

        router().oneshot(request).await.unwrap().status()
    }

    #[tokio::test]
    async fn accepts_a_json_event() {
        let status = post_hook(r#"{"hook_event_name":"Stop"}"#).await;
        assert_eq!(status, StatusCode::OK);
    }

    #[tokio::test]
    async fn rejects_invalid_json() {
        let status = post_hook("not json").await;
        assert_eq!(status, StatusCode::BAD_REQUEST);
    }
}
