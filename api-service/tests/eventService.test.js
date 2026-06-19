const { buildKafkaEvent, normalizePayload } = require('../src/services/eventService');

describe('buildKafkaEvent', () => {
  test('creates a kafka event with expected shape', () => {
    const event = buildKafkaEvent({
      eventType: 'user_liked_post',
      payload: { user_id: 'user-1', post_id: 'post-1', recipient_id: 'user-2' }
    });

    expect(event.event_type).toBe('user_liked_post');
    expect(event.payload.recipient_id).toBe('user-2');
    expect(event.event_id).toBeDefined();
    expect(event.timestamp).toBeDefined();
  });

  test('normalizes payload fields for downstream consumers', () => {
    const normalized = normalizePayload('user_liked_post', {
      user_id: 'user-1',
      post_id: 'post-1',
      liked_by_user_id: 'user-2'
    });

    expect(normalized.target_id).toBe('post-1');
    expect(normalized.recipient_id).toBe('user-2');
  });
});
