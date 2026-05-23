use validator::Validate;

use crate::{
    error::AppResult,
    models::notification::{EnqueueNotificationRequest, NotificationJob, NotificationOutbox},
    redis::{self, NOTIFICATIONS_QUEUE},
    repositories::notification as repo,
    state::AppState,
};

pub async fn enqueue(
    state: &AppState,
    req: EnqueueNotificationRequest,
) -> AppResult<NotificationOutbox> {
    req.validate()?;
    let outbox = repo::create(&state.db, &req).await?;

    let job = NotificationJob {
        outbox_id: outbox.id,
        channel: outbox.channel.clone(),
        template: outbox.template.clone(),
        payload: outbox.payload.clone(),
    };

    let mut redis = state.redis.clone();
    redis::enqueue_json(&mut redis, NOTIFICATIONS_QUEUE, &job).await?;

    Ok(outbox)
}

pub async fn list(state: &AppState) -> AppResult<Vec<NotificationOutbox>> {
    repo::list(&state.db).await
}
