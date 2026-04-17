const express = require("express");

const userController = require("../controllers/user.controller");
const { requireAuth } = require("../middlewares/auth.middleware");
const { requireRole } = require("../middlewares/role.middleware");
const ROLES = require("../constants/roles");

const router = express.Router();

router.get("/profile", requireAuth, requireRole(ROLES.USER, ROLES.ADMIN), userController.getProfile);
router.get("/history", requireAuth, requireRole(ROLES.USER, ROLES.ADMIN), userController.getHistory);

module.exports = router;
