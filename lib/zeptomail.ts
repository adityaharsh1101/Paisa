/**
 * ZeptoMail Email Service
 * 
 * Transactional email service following CORE_INTELLIGENCE Standard v2.2
 * - EU region API (api.zeptomail.eu)
 * - Bilingual support (EN/DE)
 * - Proper token prefix handling with trim()
 * 
 * Usage:
 *   import { sendEmail } from '@/lib/zeptomail';
 *   await sendEmail({ to, subject, htmlContent });
 */

import { SendMailClient } from 'zeptomail';

// Initialize ZeptoMail client with proper token handling
function getClient(): SendMailClient | null {
  const rawToken = (process.env.ZEPTOMAIL_SEND_TOKEN || '').trim();

  // Check if configured
  if (!rawToken || rawToken === 'YOUR_ZEPTOMAIL_TOKEN') {
    console.warn('⚠️ ZeptoMail token not configured');
    return null;
  }

  // Add required prefix if not present (CORE_INTELLIGENCE Standard)
  const authHeaderToken = rawToken.startsWith('Zoho-enczapikey')
    ? rawToken
    : `Zoho-enczapikey ${rawToken}`;

  return new SendMailClient({
    url: 'https://api.zeptomail.eu/', // EU region (mandatory)
    token: authHeaderToken,
  });
}

export interface EmailOptions {
  to: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
  fromEmail?: string;
  fromName?: string;
  replyTo?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: Array<{
    mime_type: string;
    name: string;
    content: string; // Base64 encoded
  }>;
}

export async function sendEmail(options: EmailOptions) {
  const client = getClient();

  if (!client) {
    console.error('❌ ZeptoMail not configured. Set ZEPTOMAIL_SEND_TOKEN in .env.local');
    return {
      success: false,
      error: 'Email service not configured',
    };
  }

  const fromEmail = options.fromEmail || process.env.ZEPTOMAIL_FROM_EMAIL || 'hello@paisa.app';
  const fromName = options.fromName || process.env.ZEPTOMAIL_FROM_NAME || 'Paisa';

  const emailData: any = {
    from: {
      address: fromEmail,
      name: fromName,
    },
    to: [
      {
        email_address: {
          address: options.to,
          name: options.to.split('@')[0],
        },
      },
    ],
    subject: options.subject,
    htmlbody: options.htmlContent,
  };

  // Add text content if provided
  if (options.textContent) {
    emailData.textbody = options.textContent;
  }

  // Add reply-to if provided
  if (options.replyTo) {
    emailData.reply_to = [{ address: options.replyTo }];
  }

  // Add CC if provided
  if (options.cc && options.cc.length > 0) {
    emailData.cc = options.cc.map((email) => ({
      email_address: { address: email, name: email.split('@')[0] },
    }));
  }

  // Add BCC if provided
  if (options.bcc && options.bcc.length > 0) {
    emailData.bcc = options.bcc.map((email) => ({
      email_address: { address: email, name: email.split('@')[0] },
    }));
  }

  // Add attachments if provided
  if (options.attachments && options.attachments.length > 0) {
    emailData.attachments = options.attachments;
  }

  try {
    const response = await client.sendMail(emailData);
    console.log(`✅ Email sent to ${options.to}: ${options.subject}`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error('❌ Email sending failed:', error);
    return {
      success: false,
      error: error.message || 'Failed to send email',
    };
  }
}

// Email templates for common use cases (Superior Shiny v2.2 aesthetic)

export function createPaymentReceiptEmail(params: {
  userName: string;
  amount: number;
  currency: string;
  paymentId: string;
  date: string;
}): { html: string; text: string } {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Receipt</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #0A0A0A; font-family: Georgia, serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0A0A0A; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #0A0A0A; border: 1px solid #FFFFFF;">
              <tr>
                <td style="padding: 40px; text-align: center;">
                  <h1 style="color: #FFFFFF; font-size: 56px; letter-spacing: 12px; margin: 0 0 20px 0; font-weight: 300;">
                    PAISA
                  </h1>
                  <p style="color: #FFFFFF; font-size: 18px; letter-spacing: 2px; margin: 0 0 40px 0; opacity: 0.8;">
                    PAYMENT RECEIPT
                  </p>
                  <p style="color: #FFFFFF; font-size: 16px; line-height: 1.6; margin: 20px 0;">
                    Dear ${params.userName},
                  </p>
                  <p style="color: #FFFFFF; font-size: 16px; line-height: 1.6; margin: 20px 0;">
                    Thank you for your payment. Your transaction has been processed successfully.
                  </p>
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0; border-top: 1px solid #FFFFFF; border-bottom: 1px solid #FFFFFF; padding: 20px 0;">
                    <tr>
                      <td style="color: #FFFFFF; font-size: 14px; padding: 10px 0; opacity: 0.7;">Amount Paid</td>
                      <td style="color: #FFFFFF; font-size: 18px; text-align: right; font-weight: bold;">${params.currency} ${params.amount.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td style="color: #FFFFFF; font-size: 14px; padding: 10px 0; opacity: 0.7;">Transaction ID</td>
                      <td style="color: #FFFFFF; font-size: 14px; text-align: right;">${params.paymentId}</td>
                    </tr>
                    <tr>
                      <td style="color: #FFFFFF; font-size: 14px; padding: 10px 0; opacity: 0.7;">Date</td>
                      <td style="color: #FFFFFF; font-size: 14px; text-align: right;">${params.date}</td>
                    </tr>
                  </table>
                  <p style="color: #FFFFFF; font-size: 14px; line-height: 1.6; margin: 30px 0 10px 0; opacity: 0.6;">
                    Fragen? Kontaktieren Sie uns unter hello@paisa.app
                  </p>
                  <p style="color: #FFFFFF; font-size: 12px; line-height: 1.6; margin: 20px 0 0 0; opacity: 0.5;">
                    Questions? Reach us at hello@paisa.app
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
PAISA - PAYMENT RECEIPT

Dear ${params.userName},

Thank you for your payment. Your transaction has been processed successfully.

Amount Paid: ${params.currency} ${params.amount.toFixed(2)}
Transaction ID: ${params.paymentId}
Date: ${params.date}

Fragen? Kontaktieren Sie uns unter hello@paisa.app
Questions? Reach us at hello@paisa.app
  `;

  return { html, text };
}

export function createTeamInviteEmail(params: {
  inviteeName: string;
  inviterName: string;
  workspaceName: string;
  inviteLink: string;
}): { html: string; text: string } {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Team Invitation</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #0A0A0A; font-family: Georgia, serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0A0A0A; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #0A0A0A; border: 1px solid #FFFFFF;">
              <tr>
                <td style="padding: 40px; text-align: center;">
                  <h1 style="color: #FFFFFF; font-size: 56px; letter-spacing: 12px; margin: 0 0 20px 0; font-weight: 300;">
                    PAISA
                  </h1>
                  <p style="color: #FFFFFF; font-size: 18px; letter-spacing: 2px; margin: 0 0 40px 0; opacity: 0.8;">
                    TEAM INVITATION
                  </p>
                  <p style="color: #FFFFFF; font-size: 16px; line-height: 1.6; margin: 20px 0;">
                    Hello ${params.inviteeName},
                  </p>
                  <p style="color: #FFFFFF; font-size: 16px; line-height: 1.6; margin: 20px 0;">
                    <strong style="color: #FFFFFF;">${params.inviterName}</strong> has invited you to join their workspace on Paisa.
                  </p>
                  <p style="color: #FFFFFF; font-size: 16px; line-height: 1.6; margin: 20px 0;">
                    Workspace: <strong style="color: #FFFFFF;">${params.workspaceName}</strong>
                  </p>
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin: 40px 0;">
                    <tr>
                      <td align="center">
                        <a href="${params.inviteLink}" style="display: inline-block; padding: 16px 40px; background-color: #FFFFFF; color: #0A0A0A; text-decoration: none; font-size: 16px; letter-spacing: 2px; font-weight: bold;">
                          ACCEPT INVITATION
                        </a>
                      </td>
                    </tr>
                  </table>
                  <p style="color: #FFFFFF; font-size: 14px; line-height: 1.6; margin: 30px 0 10px 0; opacity: 0.6;">
                    Einladungslink: ${params.inviteLink}
                  </p>
                  <p style="color: #FFFFFF; font-size: 12px; line-height: 1.6; margin: 20px 0 0 0; opacity: 0.5;">
                    If you didn't expect this invitation, you can safely ignore this email.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
PAISA - TEAM INVITATION

Hello ${params.inviteeName},

${params.inviterName} has invited you to join their workspace on Paisa.

Workspace: ${params.workspaceName}

Accept invitation: ${params.inviteLink}

Einladungslink: ${params.inviteLink}

If you didn't expect this invitation, you can safely ignore this email.
  `;

  return { html, text };
}
