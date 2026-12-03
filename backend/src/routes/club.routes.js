const router = require('express').Router();
const clubModel = require('../models/club.model');
const followModel = require('../models/follow.model');
const followController = require('../controllers/follow.controller');
const { requireAuth } = require('../middleware/auth');
const { validateId } = require('../middleware/validate');

router.get('/', async (req, res, next) => {
  try {
    const clubs = await clubModel.listClubs();
    if (req.session.userId) {
      const followed = await followModel.isFollowingAny(
        req.session.userId,
        clubs.map((c) => c.id)
      );
      clubs.forEach((c) => { c.is_following = !!followed[c.id]; });
    }
    res.json({ clubs });
  } catch (err) { next(err); }
});

router.get('/:id', validateId, async (req, res, next) => {
  try {
    const club = await clubModel.getClub(req.params.id);
    if (!club) return res.status(404).json({ error: 'Club introuvable.' });
    const events = await clubModel.getClubUpcomingEvents(club.id);
    if (req.session.userId) {
      club.is_following = await followModel.isFollowing(req.session.userId, club.id);
    }
    res.json({ club, events });
  } catch (err) { next(err); }
});

router.post('/:id/follow', requireAuth, validateId, followController.follow);
router.delete('/:id/follow', requireAuth, validateId, followController.unfollow);

module.exports = router;
