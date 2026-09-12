/**
 * POST /api/email/send
 * 
 * Generic email endpoint using ZeptoMail service.
 * Can be called from anywhere in the app for transactional emails.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { sendEmail } from '@/lib/zeptomail';

export async function POST(request: NextRequest) {
  try {
    // Verify user is authenticated
    const supabase = createServerSupabaseClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { to, subject, htmlContent, textContent, template, templateData } = body;

    if (!to || !subject) {
      return NextResponse.json(
        { error: 'Recipient (to) and subject are required' },
        { status: 400 }
      );
    }

    // Allow email sending without htmlContent if using a template
    let finalHtmlContent = htmlContent;
    let finalTextContent = textContent;

    // TODO: Add template system if needed
    if (template && templateData) {
      // Future: Support for predefined email templates
      console.log(`Using template: ${template}`);
    }

    const result = await sendEmail({
      to,
      subject,
      htmlContent: finalHtmlContent || '<p>No content</p>',
      textContent: finalTextContent,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Email sent successfully',
      data: result.data,
    });
  } catch (error: any) {
    console.error('Email sending error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to send email' },
      { status: 500 }
    );
  }
}
