const mysql = require('mysql2/promise');
const config = require('../config/env');

async function getPool() {
  return mysql.createPool({
    host: config.mysql.host,
    user: config.mysql.user,
    password: config.mysql.password,
    database: config.mysql.database,
    waitForConnections: true,
    connectionLimit: 10
  });
}

async function fetchUnreadNotifications(userId) {
  const pool = await getPool();
  const [rows] = await pool.query(
    `SELECT notification_id, recipient_user_id, event_type, message_content, status, created_at
     FROM notifications
     WHERE recipient_user_id = ? AND status = 'unread'
     ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
}

async function markNotificationAsRead(notificationId) {
  const pool = await getPool();
  const [result] = await pool.query(
    `UPDATE notifications SET status = 'read' WHERE notification_id = ?`,
    [notificationId]
  );
  return result.affectedRows > 0;
}

module.exports = { fetchUnreadNotifications, markNotificationAsRead, getPool };
