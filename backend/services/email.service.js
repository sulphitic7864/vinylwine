import nodemailer from "nodemailer";

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASS || process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM?.trim() || process.env.SMTP_FROM_EMAIL?.trim();
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !password || !from) {
    const error = new Error("Email delivery is not configured. Set the SMTP server, credentials, and sender address.");
    error.code = "SMTP_NOT_CONFIGURED";
    throw error;
  }
  return {
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    user,
    password,
    from,
    fromName: process.env.SMTP_FROM_NAME?.trim() || "Vinyl Wine Bar & Shop"
  };
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

export async function sendInquiryReply({ recipient, recipientName, replyTo, message }) {
  const config = getSmtpConfig();
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    requireTLS: !config.secure,
    auth: { user: config.user, pass: config.password },
    connectionTimeout: 15000,
    greetingTimeout: 10000,
    socketTimeout: 20000
  });
  const safeName = escapeHtml(recipientName);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
  const safeFromName = escapeHtml(config.fromName);
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Reply from Vinyl Wine Bar &amp; Shop</title>
  </head>
  <body style="margin:0;padding:0;background-color:#eeebe4;color:#302b22;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background-color:#eeebe4;">
      <tr>
        <td align="center" style="padding:36px 14px;">
          <table role="presentation" width="600" border="0" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;border-collapse:collapse;">
            <tr>
              <td bgcolor="#171512" style="padding:32px 38px 28px;background-color:#171512;border-top:3px solid #c9a45b;">
                <p style="margin:0 0 11px;color:#c9a45b;font-family:Consolas,'Courier New',monospace;font-size:10px;line-height:1.5;letter-spacing:2px;text-transform:uppercase;">Vinyl Wine Bar &amp; Shop</p>
                <p style="margin:0;color:#f5f2eb;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.15;">A note from <span style="color:#d2ae67;font-style:italic;">Vinyl</span></p>
                <p style="margin:13px 0 0;color:#b9b1a3;font-family:Consolas,'Courier New',monospace;font-size:9px;line-height:1.6;letter-spacing:1.5px;text-transform:uppercase;">Wine · Records · Good Company</p>
              </td>
            </tr>
            <tr>
              <td bgcolor="#f7f3e8" style="padding:34px 38px 30px;background-color:#f7f3e8;">
                <p style="margin:0 0 18px;color:#887b64;font-family:Consolas,'Courier New',monospace;font-size:9px;line-height:1.5;letter-spacing:1.7px;text-transform:uppercase;">A personal reply</p>
                <p style="margin:0 0 20px;color:#302b22;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.4;">Hi ${safeName},</p>
                <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
                  <tr>
                    <td width="3" bgcolor="#c9a45b" style="width:3px;background-color:#c9a45b;font-size:0;line-height:0;">&nbsp;</td>
                    <td bgcolor="#f0ece3" style="padding:19px 21px;background-color:#f0ece3;color:#504b43;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.8;overflow-wrap:anywhere;">${safeMessage}</td>
                  </tr>
                </table>
                <p style="margin:24px 0 0;color:#504b43;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.7;">Best,<br><span style="color:#302b22;font-family:Georgia,'Times New Roman',serif;font-size:18px;">${safeFromName}</span></p>
              </td>
            </tr>
            <tr>
              <td bgcolor="#171512" style="padding:18px 38px;background-color:#171512;">
                <p style="margin:0;color:#b9b1a3;font-family:Consolas,'Courier New',monospace;font-size:9px;line-height:1.7;letter-spacing:1px;text-transform:uppercase;">Alameda, California <span style="color:#c9a45b;">·</span> Wine, records &amp; good company</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  try {
    await transporter.sendMail({
      from: { name: config.fromName, address: config.from },
      to: recipient,
      replyTo,
      subject: "Re: Your inquiry to Vinyl Wine Bar & Shop",
      text: `Hi ${recipientName},\n\n${message}\n\nBest,\n${config.fromName}`,
      html
    });
  } finally {
    transporter.close();
  }
}
