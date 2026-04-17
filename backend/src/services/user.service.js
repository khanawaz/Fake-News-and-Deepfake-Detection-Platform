const { Role } = require("@prisma/client");

const NotFoundError = require("../errors/NotFoundError");
const detectionRepository = require("../repositories/detection.repository");
const userRepository = require("../repositories/user.repository");

async function getProfile(userId) {
  const user = await userRepository.findById(userId, {
    include: {
      _count: { select: { detections: true } },
    },
  });

  if (!user) {
    throw new NotFoundError("User not found");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    detectionCount: user._count.detections,
  };
}

async function getHistory(userId) {
  return detectionRepository.listByUser(userId);
}

async function getAdminUsers() {
  const users = await userRepository.listAll();
  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    detectionCount: user._count.detections,
  }));
}

async function deleteUserById(userId) {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  if (user.role === Role.ADMIN) {
    throw new NotFoundError("Admin users cannot be deleted through this endpoint");
  }

  await userRepository.delete(userId);
  return { message: "User deleted successfully" };
}

async function getAllDetections() {
  return detectionRepository.listAll();
}

module.exports = {
  getProfile,
  getHistory,
  getAdminUsers,
  deleteUserById,
  getAllDetections,
};
