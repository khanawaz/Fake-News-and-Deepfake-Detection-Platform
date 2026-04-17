const fs = require("fs/promises");
const { DetectionType, Result } = require("@prisma/client");
const { z } = require("zod");

const { env } = require("../config/env");
const logger = require("../config/logger");
const ValidationError = require("../errors/ValidationError");
const detectionRepository = require("../repositories/detection.repository");
const { uploadImage, cloudinaryEnabled } = require("../utils/cloudinary");
const { predictDeepfake, predictFakeNews } = require("../utils/mlClient");

const textSchema = z.object({ text: z.string().min(5) });

async function detectFakeNews(userId, payload) {
  const parsed = textSchema.safeParse(payload);
  if (!parsed.success) {
    throw new ValidationError("Text payload is invalid", parsed.error.flatten().fieldErrors);
  }

  const mlResponse = await predictFakeNews(parsed.data.text);
  const result = mlResponse.prediction === "REAL" ? Result.REAL : mlResponse.prediction === "FAKE" ? Result.FAKE : Result.ERROR;

  const record = await detectionRepository.create({
    userId,
    type: DetectionType.FAKE_NEWS,
    inputText: parsed.data.text,
    result,
    confidenceScore: mlResponse.confidence || 0,
  });

  return { ...mlResponse, historyId: record.id };
}

async function detectDeepfake(userId, file) {
  if (!file) {
    throw new ValidationError("Image file is required");
  }

  const fileBuffer = await fs.readFile(file.path);
  const mlResponse = await predictDeepfake(fileBuffer, file.originalname, file.mimetype);

  let imageUrl = `${env.BACKEND_PUBLIC_URL}/uploads/${file.filename}`;
  if (cloudinaryEnabled) {
    const uploadedUrl = await uploadImage(file.path);
    if (uploadedUrl) {
      imageUrl = uploadedUrl;
      await fs.unlink(file.path).catch(() => null);
    }
  }

  const result = mlResponse.prediction === "REAL" ? Result.REAL : mlResponse.prediction === "FAKE" ? Result.FAKE : Result.ERROR;
  const record = await detectionRepository.create({
    userId,
    type: DetectionType.DEEPFAKE,
    imageUrl,
    result,
    confidenceScore: mlResponse.confidence || 0,
  });

  logger.info("Deepfake detection completed", {
    userId,
    detectionId: record.id,
    originalname: file.originalname,
    storedAt: imageUrl,
  });

  return {
    ...mlResponse,
    imageUrl,
    imageFilename: file.filename,
    imageMimeType: file.mimetype,
    originalFilename: file.originalname,
    historyId: record.id,
  };
}

module.exports = { detectFakeNews, detectDeepfake };
