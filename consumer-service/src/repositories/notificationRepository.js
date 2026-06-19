const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../config/db');

async function createNotificationFromEvent(event, messageContent) {
  const pool = getPool();
  const notificationId = uuidv4();
  try {
    const [result] = await pool.query(
      `INSERT INTO notifications (notification_id, recipient_user_id, event_type, message_content, status, processed_event_id)
       VALUES (?, ?, ?, ?, 'unread', ?)` ,
      [notificationId, event.payload.recipient_id, event.event_type, messageContent, event.event_id]
    );
    return { notificationId, affectedRows: result.affectedRows, inserted: true };
  } catch (error) {
    if (error && error.code === 'ER_DUP_ENTRY') {
      return { notificationId: null, affectedRows: 0, inserted: false, duplicate: true };
    }
    throw error;
  }
}

async function hasProcessedEvent(eventId) {
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT notification_id FROM notifications WHERE processed_event_id = ? LIMIT 1',
    [eventId]
  );
  return rows.length > 0;
}

module.exports = { createNotificationFromEvent, hasProcessedEvent };
