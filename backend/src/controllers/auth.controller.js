const authService = require("../services/auth.service");

async function signup(req, res, next) {
  try {
    const data = await authService.signup(req.body);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const data = await authService.login(req.body);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function verifyEmail(req, res, next) {
  try {
    const data = await authService.verifyEmail(req.body);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const data = await authService.forgotPassword(req.body);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const data = await authService.resetPassword(req.body);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

module.exports = { signup, login, verifyEmail, forgotPassword, resetPassword };
