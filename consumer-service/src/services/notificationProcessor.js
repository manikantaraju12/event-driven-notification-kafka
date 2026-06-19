function buildMessage(event) {
  if (event.event_type === 'user_liked_post') {
    return `Your post was liked by user ${event.payload.user_id}.`;
  }
  if (event.event_type === 'user_commented') {
    return `Your post received a comment from user ${event.payload.user_id}: ${event.payload.comment_text}`;
  }
  return 'You have a new notification.';
}

async function processEvent(event, repository) {
  const messageContent = buildMessage(event);
  const created = await repository.createNotificationFromEvent(event, messageContent);
  if (created.duplicate) {
    return { skipped: true, duplicate: true };
  }
  return { skipped: false, notificationId: created.notificationId };
}

module.exports = { buildMessage, processEvent };
