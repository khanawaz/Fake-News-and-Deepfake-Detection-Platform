const cloudinary = require("cloudinary").v2;

const { env } = require("../config/env");

const enabled =
  Boolean(env.CLOUDINARY_CLOUD_NAME) &&
  Boolean(env.CLOUDINARY_API_KEY) &&
  Boolean(env.CLOUDINARY_API_SECRET);

if (enabled) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

async function uploadImage(filePath) {
  if (!enabled) {
    return null;
  }

  const result = await cloudinary.uploader.upload(filePath, {
    folder: "fake-news-detection/deepfakes",
    resource_type: "image",
  });

  return result.secure_url;
}

module.exports = { uploadImage, cloudinaryEnabled: enabled };
