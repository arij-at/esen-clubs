const router = require('express').Router();
const controller = require('../controllers/notification.controller');
const { requireAuth } = require('../middleware/auth');
const { validateId } = require('../middleware/validate');

router.get('/', requireAuth, controller.list);
router.get('/unread-count', requireAuth, controller.unreadCount);
router.post('/read-all', requireAuth, controller.markAllRead);
router.post('/:id/read', requireAuth, validateId, controller.markRead);

module.exports = router;
