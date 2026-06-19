const express = require('express');
const Joi = require('joi');
const { validate } = require('../middlewares/validate');
const { buildKafkaEvent } = require('../services/eventService');
const { publishEvent } = require('../config/kafka');
const { fetchUnreadNotifications, markNotificationAsRead } = require('../services/notificationRepository');

const router = express.Router();

const activitySchema = Joi.object({
  event_type: Joi.string().valid('user_liked_post', 'user_commented').required(),
  payload: Joi.object({
    user_id: Joi.string().required(),
    target_id: Joi.string().optional(),
    post_id: Joi.string().optional(),
    comment_text: Joi.string().optional(),
    recipient_id: Joi.string().optional(),
    liked_by_user_id: Joi.string().optional()
  }).required()
}).custom((value, helpers) => {
  const targetId = value.payload.target_id || value.payload.post_id;
  const recipientId = value.payload.recipient_id || value.payload.liked_by_user_id;

  if (value.event_type === 'user_liked_post' && !targetId) {
    return helpers.error('any.custom', { message: 'target_id or post_id is required for user_liked_post' });
  }
  if (!recipientId) {
    return helpers.error('any.custom', { message: 'recipient_id or liked_by_user_id is required' });
  }
  if (value.event_type === 'user_commented' && !value.payload.comment_text) {
    return helpers.error('any.custom', { message: 'comment_text is required for user_commented' });
  }
  return value;
}, 'event specific validation');

const userIdSchema = Joi.object({
  userId: Joi.string().required()
});

const notificationIdSchema = Joi.object({
  notificationId: Joi.string().required()
});

router.post('/api/user-activity-events', validate(activitySchema), async (req, res, next) => {
  try {
    const event = buildKafkaEvent({ eventType: req.body.event_type, payload: req.body.payload });
    await publishEvent('user-activity', event);
    return res.status(202).json({ message: 'Event published successfully', event_id: event.event_id });
  } catch (error) {
    return next(error);
  }
});

router.get('/api/users/:userId/notifications', validate(userIdSchema, 'params'), async (req, res, next) => {
  try {
    const notifications = await fetchUnreadNotifications(req.params.userId);
    return res.status(200).json(notifications);
  } catch (error) {
    return next(error);
  }
});

router.patch('/api/notifications/:notificationId/read', validate(notificationIdSchema, 'params'), async (req, res, next) => {
  try {
    const updated = await markNotificationAsRead(req.params.notificationId);
    if (!updated) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

module.exports = { router, activitySchema };
