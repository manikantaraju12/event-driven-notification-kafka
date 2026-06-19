const { buildMessage, processEvent } = require('../src/services/notificationProcessor');

describe('notificationProcessor', () => {
  test('buildMessage handles like events', () => {
    const message = buildMessage({
      event_type: 'user_liked_post',
      payload: { user_id: 'user-1' }
    });

    expect(message).toContain('user-1');
  });

  test('processEvent skips already processed events', async () => {
    const repository = {
      createNotificationFromEvent: jest.fn().mockResolvedValue({ duplicate: true })
    };

    const result = await processEvent({ event_id: 'event-1', event_type: 'user_liked_post', payload: { user_id: 'user-1' } }, repository);

    expect(result.skipped).toBe(true);
    expect(result.duplicate).toBe(true);
    expect(repository.createNotificationFromEvent).toHaveBeenCalledTimes(1);
  });

  test('processEvent creates a notification for fresh events', async () => {
    const repository = {
      createNotificationFromEvent: jest.fn().mockResolvedValue({ notificationId: 'notification-1' })
    };

    const result = await processEvent({
      event_id: 'event-2',
      event_type: 'user_commented',
      payload: { user_id: 'user-1', comment_text: 'Nice post' }
    }, repository);

    expect(result.skipped).toBe(false);
    expect(result.notificationId).toBe('notification-1');
    expect(repository.createNotificationFromEvent).toHaveBeenCalledWith(
      expect.objectContaining({ event_id: 'event-2' }),
      expect.stringContaining('Nice post')
    );
  });
});
