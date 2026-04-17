const userService = require("../services/user.service");

async function getProfile(req, res, next) {
  try {
    const data = await userService.getProfile(req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function getHistory(req, res, next) {
  try {
    const data = await userService.getHistory(req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

module.exports = { getProfile, getHistory };
