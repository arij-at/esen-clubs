const router = require('express').Router();
const eventModel = require('../models/event.model');
const registrationModel = require('../models/registration.model');
const registrationController = require('../controllers/registration.controller');
const { requireAuth } = require('../middleware/auth');
const { validateId } = require('../middleware/validate');

router.get('/', async (req, res, next) => {
  try {
    const events = await eventModel.listPublishedEvents({
      search: req.query.search,
      clubId: req.query.club ? parseInt(req.query.club, 10) : undefined,
      category: req.query.category,
      from: req.query.from,
      to: req.query.to
    });
    res.json({ events });
  } catch (err) { next(err); }
});

router.get('/:id', validateId, async (req, res, next) => {
  try {
    const event = await eventModel.getEvent(req.params.id);
    if (!event) return res.status(404).json({ error: 'Événement introuvable.' });
    if (req.session.userId) {
      event.my_registration = await registrationModel.getActive(req.session.userId, event.id);
    }
    res.json({ event });
  } catch (err) { next(err); }
});

router.post('/:id/register', requireAuth, validateId, registrationController.register);
router.delete('/:id/register', requireAuth, validateId, registrationController.cancel);

module.exports = router;
