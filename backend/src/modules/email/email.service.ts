import transporter from "../../lib/mailer";
import { env } from "../../config/env";
import { verificationEmailTemplate } from "./templates/verification.template";
import { passwordResetEmailTemplate } from "./templates/password-reset.template";

interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export const sendEmail = async (data: SendEmailInput): Promise<void> => {
  await transporter.sendMail({
    from: env.EMAIL_FROM,
    to: data.to,
    subject: data.subject,
    text: data.text,
    html: data.html,
  });
};

export const sendVerificationEmail = async (
  email: string,
  token: string,
): Promise<void> => {
  const verificationUrl = new URL("/verify-email", env.CLIENT_URL);

  verificationUrl.hash = new URLSearchParams({
    token,
  }).toString();

  await sendEmail({
    to: email,

    subject: "Verify your PulseCheck email",

    text: `Verify your email: ${verificationUrl.toString()}`,

    html: verificationEmailTemplate(
      verificationUrl.toString(),
      env.EMAIL_VERIFICATION_EXPIRES_IN,
    ),
  });
};

export const sendPasswordResetEmail = async (email: string, token: string) => {
  const resetUrl = new URL("/reset-password", env.CLIENT_URL);

  resetUrl.hash = new URLSearchParams({
    token,
  }).toString();

  await sendEmail({
    to: email,

    subject: "Reset your PulseCheck password",

    text: `Reset your password: ${resetUrl.toString()}`,

    html: passwordResetEmailTemplate(
      resetUrl.toString(),
      env.PASSWORD_RESET_EXPIRES_IN,
    ),
  });
};

export const sendPasswordChangedEmail = async (
  email: string,
): Promise<void> => {
  await sendEmail({
    to: email,

    subject: "Your PulseCheck password has changed",

    text: `
      Your PulseCheck account password has been changed.

      Your existing login sessions have been revoked.

      If you did not make this change,
      please secure your email account and contact support.
      `.trim(),
  });
};
