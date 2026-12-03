const followModel = require('../models/follow.model');

function handleAppError(res, err) {
  if (err && err.isAppError) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error.' });
}

async function follow(req, res) {
  try {
    const result = await followModel.followClub(req.session.userId, Number(req.params.id));
    res.status(201).json(result);
  } catch (err) {
    handleAppError(res, err);
  }
}

async function unfollow(req, res) {
  try {
    const result = await followModel.unfollowClub(req.session.userId, Number(req.params.id));
    res.json(result);
  } catch (err) {
    handleAppError(res, err);
  }
}

async function myFollows(req, res) {
  const clubs = await followModel.listByUser(req.session.userId);
  res.json({ clubs });
}

module.exports = { follow, unfollow, myFollows };
