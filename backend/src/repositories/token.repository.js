const BaseRepository = require("../base/BaseRepository");
const prisma = require("../db/prisma");

class TokenRepository extends BaseRepository {
  constructor() {
    super(prisma.token);
  }

  findByToken(token, type) {
    return prisma.token.findFirst({ where: { token, type } });
  }

  deleteManyByUserAndType(userId, type) {
    return prisma.token.deleteMany({ where: { userId, type } });
  }
}

module.exports = new TokenRepository();
