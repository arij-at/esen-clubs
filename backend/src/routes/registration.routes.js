const router = require('express').Router();
const controller = require('../controllers/registration.controller');
const { requireAuth } = require('../middleware/auth');

router.get('/me', requireAuth, controller.myRegistrations);

module.exports = router;
