const express = require("express");

const adminController = require("../controllers/admin.controller");
const { requireAuth } = require("../middlewares/auth.middleware");
const { requireRole } = require("../middlewares/role.middleware");
const ROLES = require("../constants/roles");

const router = express.Router();

router.get("/users", requireAuth, requireRole(ROLES.ADMIN), adminController.listUsers);
router.delete("/user/:id", requireAuth, requireRole(ROLES.ADMIN), adminController.deleteUser);
router.get("/detections", requireAuth, requireRole(ROLES.ADMIN), adminController.listDetections);

module.exports = router;
