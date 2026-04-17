const BaseRepository = require("../base/BaseRepository");
const prisma = require("../db/prisma");

class DetectionRepository extends BaseRepository {
  constructor() {
    super(prisma.detectionHistory);
  }

  listByUser(userId) {
    return prisma.detectionHistory.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  listAll() {
    return prisma.detectionHistory.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}

module.exports = new DetectionRepository();
