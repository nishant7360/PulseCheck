import transporter from "../../lib/mailer";
import { env } from "../../config/env";
import { verificationEmailTemplate } from "./templates/verification.template";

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
