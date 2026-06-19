# Event-Driven Notification Service

A Kafka-backed notification system with a REST API that publishes user activity events and a consumer service that transforms events into persisted notifications in MySQL.

## Architecture

- API service accepts user activity events and publishes structured JSON messages to Kafka.
- Consumer service subscribes to the `user-activity` topic, builds notifications, and stores them in MySQL.
- Idempotency is enforced with a unique `processed_event_id` column in the notifications table.
- The consumer exposes a lightweight health endpoint on port `3001` so Compose can confirm it is responsive.

See [ARCHITECTURE.md](ARCHITECTURE.md) for more detail.

## Services

- API: `POST /api/user-activity-events`, `GET /api/users/:userId/notifications`, `PATCH /api/notifications/:notificationId/read`
- Kafka topic: `user-activity`
- Database: MySQL 8.0

## Setup

1. Copy `.env.example` to `.env`.
2. Run `docker compose up --build`.
3. Wait for health checks to pass.

## API Endpoints

### POST /api/user-activity-events

Request:
```json
{
  "event_type": "user_liked_post",
  "payload": {
    "user_id": "uuid-of-liker",
    "post_id": "uuid-of-post",
    "recipient_id": "uuid-of-target-user-for-notification"
  }
}
```

Response: `202 Accepted`

Supported event types:

- `user_liked_post`
- `user_commented`

The API accepts either `target_id` or `post_id`, and either `recipient_id` or `liked_by_user_id`, then normalizes them before publishing.

### GET /api/users/{userId}/notifications

Returns unread notifications ordered by newest first.

Response example:

```json
[
  {
    "notification_id": "uuid-1",
    "recipient_user_id": "uuid-of-user",
    "event_type": "user_liked_post",
    "message_content": "Your post was liked by user user-1.",
    "status": "unread",
    "created_at": "2026-06-19T10:00:00.000Z"
  }
]
```

### PATCH /api/notifications/{notificationId}/read

Marks a notification as read and returns `204 No Content`.

## Kafka Message Schema

```json
{
  "event_id": "uuid-unique-for-this-event-instance",
  "timestamp": "2026-06-19T10:00:00.000Z",
  "source": "api-service",
  "event_type": "user_liked_post",
  "payload": {
    "user_id": "uuid-of-actor",
    "target_id": "uuid-of-target-entity",
    "recipient_id": "uuid-of-user-to-notify"
  }
}
```

## Database Schema

See [database/init.sql](database/init.sql).

Key indexes:

- `processed_event_id` is unique for idempotency.
- `(recipient_user_id, status)` supports unread notification queries.

## Tests

Run inside the containers:

```bash
docker compose exec api-service npm test
docker compose exec consumer-service npm test
```

## Operational Notes

- If Kafka delivery fails on publish, the API returns a 500 and does not acknowledge the request as accepted.
- If the consumer receives a duplicate `processed_event_id`, the insert is skipped by the unique index and the message is treated as already processed.
- A DLQ is not implemented in this version, but the architecture notes outline where it would fit.
