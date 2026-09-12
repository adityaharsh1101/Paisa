/**
 * POST /api/razorpay/webhook
 * 
 * Handles Razorpay webhook events for payment lifecycle.
 * Verifies signature and processes payment states.
 * 
 * CORE_INTELLIGENCE Standard v2.2:
 * - Verifies x-razorpay-signature header
 * - Implements idempotency check
 * - Handles: payment_link.paid, payment.failed, payment.authorized
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { verifyWebhookSignature } from '@/lib/razorpay';

export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature') || '';

    // Verify webhook signature (MANDATORY per v2.2 standard)
    const isValid = verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      console.error('❌ Invalid webhook signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Parse the webhook payload
    const payload = JSON.parse(rawBody);
    const { event, payload: eventData } = payload;

    console.log(`📥 Razorpay Webhook Event: ${event}`);

    // Initialize Supabase for database operations
    const supabase = createServerSupabaseClient();

    // Handle different webhook events
    switch (event) {
      case 'payment_link.paid':
      case 'payment.authorized':
        await handlePaymentSuccess(eventData, supabase);
        break;

      case 'payment.captured':
        await handlePaymentCaptured(eventData, supabase);
        break;

      case 'payment.failed':
        await handlePaymentFailure(eventData, supabase);
        break;

      default:
        console.log(`⚠️ Unhandled event: ${event}`);
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

/**
 * Handle successful payment events
 */
async function handlePaymentSuccess(eventData: any, supabase: any) {
  const payment = eventData.payment || eventData;
  const { id: paymentId, order_id, amount, currency, notes } = payment;

  console.log(`✅ Payment successful: ${paymentId}`);

  // Idempotency check: Check if payment already processed
  const { data: existingPayment } = await supabase
    .from('payments')
    .select('id')
    .eq('razorpay_payment_id', paymentId)
    .single();

  if (existingPayment) {
    console.log(`⚠️ Payment already processed: ${paymentId}`);
    return;
  }

  // Insert payment record
  const { error } = await supabase.from('payments').insert({
    razorpay_payment_id: paymentId,
    razorpay_order_id: order_id,
    user_id: notes?.userId || null,
    amount: Number(amount) / 100, // Convert from paise to INR
    currency: currency || 'INR',
    status: 'authorized',
    metadata: payment,
    created_at: new Date().toISOString(),
  });

  if (error) {
    console.error('Failed to save payment:', error);
    throw error;
  }

  // TODO: Trigger email notification via ZeptoMail
  // TODO: Update user's subscription/credits if applicable
}

/**
 * Handle payment captured (final settlement)
 */
async function handlePaymentCaptured(eventData: any, supabase: any) {
  const payment = eventData.payment || eventData;
  const { id: paymentId } = payment;

  console.log(`💰 Payment captured: ${paymentId}`);

  // Update payment status to 'completed'
  const { error } = await supabase
    .from('payments')
    .update({
      status: 'completed',
      captured_at: new Date().toISOString(),
    })
    .eq('razorpay_payment_id', paymentId);

  if (error) {
    console.error('Failed to update payment status:', error);
  }
}

/**
 * Handle payment failure
 */
async function handlePaymentFailure(eventData: any, supabase: any) {
  const payment = eventData.payment || eventData;
  const { id: paymentId, order_id, error_code, error_description, notes } = payment;

  console.log(`❌ Payment failed: ${paymentId} - ${error_description}`);

  // Idempotency check
  const { data: existingPayment } = await supabase
    .from('payments')
    .select('id')
    .eq('razorpay_payment_id', paymentId)
    .single();

  if (existingPayment) {
    console.log(`⚠️ Failure already recorded: ${paymentId}`);
    return;
  }

  // Record failed payment
  const { error } = await supabase.from('payments').insert({
    razorpay_payment_id: paymentId,
    razorpay_order_id: order_id,
    user_id: notes?.userId || null,
    amount: 0,
    currency: 'INR',
    status: 'failed',
    error_code,
    error_description,
    metadata: payment,
    created_at: new Date().toISOString(),
  });

  if (error) {
    console.error('Failed to record failed payment:', error);
  }

  // TODO: Send failure notification email via ZeptoMail
}
