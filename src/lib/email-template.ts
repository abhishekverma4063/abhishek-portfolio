import type { ContactFormInput } from "./contact-schema";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Generates a high-contrast dark/emerald HTML email matching the CyberDev aesthetic.
 */
export function buildContactEmailHtml(data: ContactFormInput): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeSubject = escapeHtml(data.subject);
  const safeMessage = escapeHtml(data.message).replace(/\r?\n/g, "<br />");
  const timestamp = new Date().toUTCString();

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Portfolio Inquiry</title>
  </head>
  <body style="margin:0;padding:0;background-color:#070609;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f4f4f5;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#070609;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#0f0c12;border:1px solid #241b28;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:24px 28px;border-bottom:1px solid #241b28;background:linear-gradient(135deg, rgba(225,29,72,0.18) 0%, rgba(88,28,135,0.12) 55%, rgba(15,12,18,0.96) 100%);">
                <p style="margin:0 0 6px;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#fb7185;">
                  Abhishek Verma &bull; Portfolio Contact
                </p>
                <h1 style="margin:0;font-size:22px;font-weight:700;color:#f4f4f5;letter-spacing:-0.02em;">
                  New Message Received
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:20px;background-color:#070609;border:1px solid #241b28;border-radius:12px;">
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid #241b28;">
                      <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;margin-bottom:4px;">From</span>
                      <span style="font-size:15px;font-weight:600;color:#f4f4f5;">${safeName}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid #241b28;">
                      <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;margin-bottom:4px;">Reply-To Email</span>
                      <a href="mailto:${safeEmail}" style="font-size:14px;color:#fb7185;text-decoration:none;">${safeEmail}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 18px;">
                      <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;margin-bottom:4px;">Subject</span>
                      <span style="font-size:14px;font-weight:500;color:#f4f4f5;">${safeSubject}</span>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 8px;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#fb7185;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;">
                  Message Body
                </p>
                <div style="padding:18px;background-color:#070609;border:1px solid #241b28;border-left:3px solid #e11d48;border-radius:10px;font-size:14px;line-height:1.65;color:#e4e4e7;">
                  ${safeMessage}
                </div>

                <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:24px;">
                  <tr>
                    <td style="border-radius:8px;background-color:#e11d48;">
                      <a href="mailto:${safeEmail}?subject=Re:%20${encodeURIComponent(data.subject)}" style="display:inline-block;padding:11px 22px;font-size:13px;font-weight:600;color:#ffffff;text-decoration:none;">
                        Reply to ${safeName}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;border-top:1px solid #241b28;background-color:#0a080c;">
                <p style="margin:0;font-size:11px;color:#71717a;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;">
                  Sent via Abhishek Verma Portfolio &bull; ${escapeHtml(timestamp)}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildContactEmailText(data: ContactFormInput): string {
  return [
    "New message from your Abhishek Verma portfolio",
    "--------------------------------------------",
    `Name:    ${data.name}`,
    `Email:   ${data.email}`,
    `Subject: ${data.subject}`,
    "",
    "Message:",
    data.message,
  ].join("\n");
}
