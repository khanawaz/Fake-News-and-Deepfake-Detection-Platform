const express = require("express");

const adminRoutes = require("./admin.routes");
const authRoutes = require("./auth.routes");
const detectRoutes = require("./detect.routes");
const userRoutes = require("./user.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/detect", detectRoutes);
router.use("/user", userRoutes);
router.use("/admin", adminRoutes);

module.exports = router;
