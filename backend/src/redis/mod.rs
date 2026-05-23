use redis::aio::ConnectionManager;
use serde::Serialize;

pub const NOTIFICATIONS_QUEUE: &str = "notifications:pending";

pub async fn enqueue_json<T: Serialize>(
    redis: &mut ConnectionManager,
    queue: &str,
    payload: &T,
) -> redis::RedisResult<()> {
    let body = serde_json::to_string(payload).expect("serialize notification payload");
    redis::cmd("LPUSH")
        .arg(queue)
        .arg(body)
        .query_async(redis)
        .await
}
