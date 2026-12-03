const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const { requireFields } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

router.post('/register', requireFields('firstName', 'lastName', 'email', 'password'), controller.register);
router.post('/login', requireFields('email', 'password'), controller.login);
router.post('/logout', controller.logout);
router.get('/me', requireAuth, controller.me);
router.post('/forgot-password', requireFields('email'), controller.forgotPassword);
router.post('/reset-password', requireFields('token', 'password'), controller.resetPassword);

module.exports = router;
