const BaseRepository = require("../base/BaseRepository");
const prisma = require("../db/prisma");

class UserRepository extends BaseRepository {
  constructor() {
    super(prisma.user);
  }

  findByEmail(email) {
    return prisma.user.findUnique({ where: { email } });
  }

  listAll() {
    return prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { detections: true } } },
    });
  }
}

module.exports = new UserRepository();
