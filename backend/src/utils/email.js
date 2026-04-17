const nodemailer = require("nodemailer");
const axios = require("axios");

const { env } = require("../config/env");
const logger = require("../config/logger");

const emailEnabled = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
const brevoEnabled = Boolean(env.BREVO_API_KEY);

const transporter = emailEnabled
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    })
  : null;

async function sendEmail({ to, subject, html, text }) {
  if (brevoEnabled) {
    await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: parseSender(env.SMTP_FROM),
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      },
      {
        headers: {
          "api-key": env.BREVO_API_KEY,
          "Content-Type": "application/json",
        },
      },
    );

    return { sent: true, provider: "brevo" };
  }

  if (!emailEnabled) {
    logger.info("SMTP not configured. Email content logged for development.", { to, subject, text, html });
    return { skipped: true };
  }

  return transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    text,
    html,
  });
}

function parseSender(senderString) {
  const match = senderString.match(/^(.*)<(.+)>$/);
  if (!match) {
    return { name: "Fake News Detection", email: senderString.trim() };
  }

  return {
    name: match[1].trim().replace(/^"|"$/g, ""),
    email: match[2].trim(),
  };
}

module.exports = { sendEmail, emailEnabled: emailEnabled || brevoEnabled };
