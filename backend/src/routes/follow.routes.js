const router = require('express').Router();
const controller = require('../controllers/follow.controller');
const { requireAuth } = require('../middleware/auth');

router.get('/me', requireAuth, controller.myFollows);

module.exports = router;
