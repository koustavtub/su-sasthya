use std::time::Duration;

use redis::AsyncCommands;
use tracing::{info, warn};

use crate::{
    models::notification::NotificationJob,
    redis::NOTIFICATIONS_QUEUE,
    repositories::notification as repo,
    state::AppState,
};

pub async fn run_notification_worker(state: AppState) {
    let mut interval = tokio::time::interval(Duration::from_secs(2));

    loop {
        interval.tick().await;

        let mut redis = state.redis.clone();
        let payload: Option<String> = redis
            .rpop(NOTIFICATIONS_QUEUE, None)
            .await
            .unwrap_or(None);

        let Some(payload) = payload else {
            continue;
        };

        match serde_json::from_str::<NotificationJob>(&payload) {
            Ok(job) => {
                info!(
                    outbox_id = %job.outbox_id,
                    channel = %job.channel,
                    template = %job.template,
                    "notification delivery stub"
                );

                if let Err(err) = repo::mark_sent(&state.db, job.outbox_id).await {
                    warn!(error = %err, "failed to mark notification sent");
                }
            }
            Err(err) => {
                warn!(error = %err, "invalid notification job payload");
            }
        }
    }
}
