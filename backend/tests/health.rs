use hospital_backend::routes::health::{health, HealthResponse};

#[tokio::test]
async fn health_returns_ok_status() {
    let response = health().await;
    assert_eq!(response.0.status, "ok");
    let _ = HealthResponse { status: "ok" };
}
