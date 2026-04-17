const { TokenType } = require("@prisma/client");
const { z } = require("zod");

const { env } = require("../config/env");
const logger = require("../config/logger");
const AuthError = require("../errors/AuthError");
const NotFoundError = require("../errors/NotFoundError");
const ValidationError = require("../errors/ValidationError");
const tokenRepository = require("../repositories/token.repository");
const userRepository = require("../repositories/user.repository");
const { comparePassword, hashPassword } = require("../utils/hash.utils");
const { signToken } = require("../utils/jwt.utils");
const { sendEmail } = require("../utils/email");
const { generateToken } = require("../utils/token.utils");

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const tokenSchema = z.object({
  token: z.string().min(10),
});

const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8),
});

function parseSchema(schema, payload) {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new ValidationError("Invalid request payload", parsed.error.flatten().fieldErrors);
  }
  return parsed.data;
}

function makeAppUrl(path, token) {
  return `${env.FRONTEND_URL}${path}?token=${token}`;
}

async function createTokenRecord(userId, type) {
  await tokenRepository.deleteManyByUserAndType(userId, type);
  const token = generateToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60);
  return tokenRepository.create({ userId, token, type, expiresAt });
}

async function signup(payload) {
  const data = parseSchema(signupSchema, payload);
  const existingUser = await userRepository.findByEmail(data.email);
  if (existingUser) {
    throw new ValidationError("Email is already registered");
  }

  const user = await userRepository.create({
    name: data.name,
    email: data.email,
    passwordHash: await hashPassword(data.password),
  });

  const verifyToken = await createTokenRecord(user.id, TokenType.VERIFY_EMAIL);
  const verifyUrl = makeAppUrl("/verify-email", verifyToken.token);

  await sendEmail({
    to: user.email,
    subject: "Verify your account",
    text: `Verify your account: ${verifyUrl}`,
    html: `<p>Verify your account by opening <a href="${verifyUrl}">${verifyUrl}</a></p>`,
  });

  logger.info("Verification token issued", { email: user.email, verifyUrl });

  return {
    message: "Signup successful. Verify your email to continue.",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
  };
}

async function login(payload) {
  const data = parseSchema(loginSchema, payload);
  const user = await userRepository.findByEmail(data.email);
  if (!user) {
    throw new AuthError("Invalid email or password");
  }

  const isPasswordValid = await comparePassword(data.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AuthError("Invalid email or password");
  }

  if (!user.isVerified) {
    throw new AuthError("Email verification required", 403);
  }

  const token = signToken({ sub: user.id, role: user.role, email: user.email });
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
  };
}

async function verifyEmail(payload) {
  const { token } = parseSchema(tokenSchema, payload);
  const record = await tokenRepository.findByToken(token, TokenType.VERIFY_EMAIL);
  if (!record || record.expiresAt < new Date()) {
    throw new ValidationError("Verification token is invalid or expired");
  }

  const user = await userRepository.findById(record.userId);
  if (!user) {
    throw new NotFoundError("User not found for verification token");
  }

  await userRepository.model.update({ where: { id: user.id }, data: { isVerified: true } });
  await tokenRepository.delete(record.id);

  return { message: "Email verified successfully" };
}

async function forgotPassword(payload) {
  const data = parseSchema(z.object({ email: z.string().email() }), payload);
  const user = await userRepository.findByEmail(data.email);
  if (!user) {
    return { message: "If the email exists, a reset link has been generated." };
  }

  const resetToken = await createTokenRecord(user.id, TokenType.RESET_PASSWORD);
  const resetUrl = makeAppUrl("/reset-password", resetToken.token);

  await sendEmail({
    to: user.email,
    subject: "Reset your password",
    text: `Reset your password: ${resetUrl}`,
    html: `<p>Reset your password by opening <a href="${resetUrl}">${resetUrl}</a></p>`,
  });

  logger.info("Password reset token issued", { email: user.email, resetUrl });

  return { message: "If the email exists, a reset link has been generated." };
}

async function resetPassword(payload) {
  const data = parseSchema(resetSchema, payload);
  const record = await tokenRepository.findByToken(data.token, TokenType.RESET_PASSWORD);
  if (!record || record.expiresAt < new Date()) {
    throw new ValidationError("Reset token is invalid or expired");
  }

  await userRepository.model.update({
    where: { id: record.userId },
    data: { passwordHash: await hashPassword(data.password) },
  });
  await tokenRepository.delete(record.id);

  return { message: "Password reset successful" };
}

module.exports = { signup, login, verifyEmail, forgotPassword, resetPassword };
