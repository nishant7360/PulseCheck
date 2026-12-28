export const verificationEmailTemplate = (
  verificationUrl: string,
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

      <h2>Verify your email address</h2>

      <p>
        Thank you for registering with PulseCheck.
        Please verify your email address to get started.
      </p>

      <a href="${verificationUrl}"
         style="display: inline-block;
                padding: 12px 24px;
                background: #2563eb;
                color: white;
                text-decoration: none;
                border-radius: 6px;">
        Verify Email
      </a>

      <p>
        This link expires in ${expiresInMinutes} minutes.
      </p>

      <p>
        If you did not create this account,
        you can safely ignore this email.
      </p>

      <hr />

      <p style="color: #64748b; font-size: 12px;">
        PulseCheck | Website Monitoring Platform
      </p>
    </div>
  `;
};
