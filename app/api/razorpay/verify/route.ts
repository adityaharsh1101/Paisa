/**
 * POST /api/razorpay/verify
 * 
 * Verifies payment signature from client-side Razorpay checkout.
 * Returns payment status and updates database.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { verifyPaymentSignature, fetchPayment } from '@/lib/razorpay';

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

    // Parse verification payload
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing required verification parameters' },
        { status: 400 }
      );
    }

    // Verify signature
    const isValid = verifyPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 403 }
      );
    }

    // Fetch payment details from Razorpay
    const payment = await fetchPayment(razorpay_payment_id);

    // Check for idempotency (prevent duplicate processing)
    const { data: existingPayment } = await supabase
      .from('payments')
      .select('id')
      .eq('razorpay_payment_id', razorpay_payment_id)
      .single();

    if (!existingPayment) {
      // Insert new payment record
      const { error } = await supabase.from('payments').insert({
        razorpay_payment_id,
        razorpay_order_id,
        user_id: session.user.id,
        amount: (Number(payment.amount) || 0) / 100, // Convert from paise
        currency: payment.currency || 'INR',
        status: payment.status || 'pending',
        metadata: payment,
        created_at: new Date().toISOString(),
      });

      if (error) {
        console.error('Failed to save verified payment:', error);
        throw error;
      }
    }

    return NextResponse.json({
      success: true,
      payment: {
        id: razorpay_payment_id,
        status: payment.status,
        amount: Number(payment.amount) / 100,
        currency: payment.currency,
      },
    });
  } catch (error: any) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { error: error.message || 'Payment verification failed' },
      { status: 500 }
    );
  }
}
