const { v4: uuidv4 } = require('uuid');

function normalizePayload(eventType, payload) {
  const normalizedPayload = {
    user_id: payload.user_id,
    target_id: payload.target_id || payload.post_id,
    recipient_id: payload.recipient_id || payload.liked_by_user_id
  };

  if (eventType === 'user_commented') {
    normalizedPayload.comment_text = payload.comment_text;
  }

  return normalizedPayload;
}

function buildKafkaEvent({ eventType, payload, source = 'api-service' }) {
  const eventId = uuidv4();
  return {
    event_id: eventId,
    timestamp: new Date().toISOString(),
    source,
    event_type: eventType,
    payload: normalizePayload(eventType, payload)
  };
}

module.exports = { buildKafkaEvent, normalizePayload };
