export const passwordResetEmailTemplate = (
  resetUrl: string,
  expiresInSeconds: number,
): string => {
  const expiresInMinutes = Math.ceil(expiresInSeconds / 60);

  return `
    <div style="font-family: Arial, sans-serif;
                max-width: 600px;
                margin: auto;
                padding: 24px;">

      <h1 style="color: #2563eb;">
        PulseCheck
      </h1>

      <h2>Reset your password</h2>

      <p>
        We received a request to reset your
        PulseCheck account password.
      </p>

      <a href="${resetUrl}"
         style="display: inline-block;
                padding: 12px 24px;
                background: #2563eb;
                color: white;
                text-decoration: none;
                border-radius: 6px;">
        Reset Password
      </a>

      <p>
        This link expires in ${expiresInMinutes} minutes
        and can only be used once.
      </p>

      <p>
        If you did not request a password reset,
        you can safely ignore this email.
      </p>

      <hr />

      <p style="color: #64748b; font-size: 12px;">
        PulseCheck | Website Monitoring Platform
      </p>
    </div>
  `;
};
