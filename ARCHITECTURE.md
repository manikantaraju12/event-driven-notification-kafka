# Architecture Overview

The system uses a classic event-driven split:

1. The API service validates request payloads, generates immutable event envelopes, and publishes them to Kafka.
2. The consumer service consumes events independently, translates them into user-facing notifications, and persists them in MySQL.
3. Idempotency is achieved by storing the source Kafka `event_id` as `processed_event_id` with a unique constraint in the notifications table.
4. Read APIs query the relational store directly for unread notifications and update notification state when marking as read.
5. The consumer exposes a local health endpoint so Docker Compose can confirm the process is alive independently of Kafka consumption progress.

## Trade-offs

- The implementation favors clarity and local-deployment simplicity over advanced transactional outbox patterns.
- A DLQ is not implemented, but the consumer is structured so failed records can be routed there in a future iteration.
- The consumer is stateless aside from MySQL, which keeps horizontal scaling straightforward.
- Duplicate processing is handled at the database boundary, which is the safest local guarantee for idempotency in this setup.
