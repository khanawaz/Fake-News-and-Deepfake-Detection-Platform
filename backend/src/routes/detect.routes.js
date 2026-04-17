const express = require("express");
const multer = require("multer");
const path = require("path");

const detectionController = require("../controllers/detection.controller");
const { requireAuth } = require("../middlewares/auth.middleware");
const { requireRole } = require("../middlewares/role.middleware");
const ROLES = require("../constants/roles");

const uploadDir = path.join(__dirname, "..", "..", "uploads");
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;
    cb(null, safeName);
  },
});

const upload = multer({ storage });
const router = express.Router();

router.post("/fake-news", requireAuth, requireRole(ROLES.USER, ROLES.ADMIN), detectionController.detectFakeNews);
router.post("/deepfake", requireAuth, requireRole(ROLES.USER, ROLES.ADMIN), upload.single("image"), detectionController.detectDeepfake);

module.exports = router;
