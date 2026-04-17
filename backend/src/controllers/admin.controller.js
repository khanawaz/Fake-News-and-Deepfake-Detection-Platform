const userService = require("../services/user.service");

async function listUsers(_req, res, next) {
  try {
    const data = await userService.getAdminUsers();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const data = await userService.deleteUserById(req.params.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function listDetections(_req, res, next) {
  try {
    const data = await userService.getAllDetections();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

module.exports = { listUsers, deleteUser, listDetections };
