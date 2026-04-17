const detectionService = require("../services/detection.service");

async function detectFakeNews(req, res, next) {
  try {
    const data = await detectionService.detectFakeNews(req.user.id, req.body);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

async function detectDeepfake(req, res, next) {
  try {
    const data = await detectionService.detectDeepfake(req.user.id, req.file);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

module.exports = { detectFakeNews, detectDeepfake };
