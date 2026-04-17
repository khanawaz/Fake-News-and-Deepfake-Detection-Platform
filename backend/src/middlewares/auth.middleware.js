const prisma = require("../db/prisma");
const AuthError = require("../errors/AuthError");
const { verifyToken } = require("../utils/jwt.utils");

async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      throw new AuthError("Authentication token is required");
    }

    const decoded = verifyToken(token);
    const user = await prisma.user.findUnique({ where: { id: decoded.sub } });

    if (!user) {
      throw new AuthError("User not found for token");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error instanceof AuthError ? error : new AuthError("Invalid or expired token"));
  }
}

module.exports = { requireAuth };
