const notificationModel = require('../models/notification.model');

async function list(req, res) {
  const notifications = await notificationModel.listByUser(req.session.userId);
  const unread = await notificationModel.countUnread(req.session.userId);
  res.json({ notifications, unread });
}

async function unreadCount(req, res) {
  const unread = await notificationModel.countUnread(req.session.userId);
  res.json({ unread });
}

async function markRead(req, res) {
  await notificationModel.markRead(Number(req.params.id), req.session.userId);
  res.status(204).end();
}

async function markAllRead(req, res) {
  await notificationModel.markAllRead(req.session.userId);
  res.status(204).end();
}

module.exports = { list, unreadCount, markRead, markAllRead };
