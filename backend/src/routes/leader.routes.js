const router = require('express').Router();
const controller = require('../controllers/leader.controller');
const { requireClub, loadClub } = require('../middleware/leader');
const { makeUploader } = require('../config/uploads');
const { requireFields, validateId } = require('../middleware/validate');

router.use(requireClub, loadClub);

router.get('/overview', controller.overview);

router.put('/club', controller.updateClub);
router.post('/club/logo', makeUploader('clubs').single('logo'), controller.updateClub);

router.get('/events', controller.listEvents);
router.get('/events/:id', validateId, controller.getEvent);
router.post('/events', makeUploader('events').single('image'), requireFields('title', 'date', 'start_time', 'max_capacity', 'category'), controller.createEvent);
router.put('/events/:id', validateId, makeUploader('events').single('image'), controller.updateEvent);
router.post('/events/:id/publish', validateId, controller.publishEvent);
router.post('/events/:id/cancel', validateId, controller.cancelEvent);
router.delete('/events/:id', validateId, controller.deleteEvent);
router.get('/events/:id/participants', validateId, controller.participants);

module.exports = router;
