/**
 * POST /api/razorpay/create-order
 * 
 * Creates a new Razorpay payment order.
 * Called from the client when user initiates payment.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { createOrder } from '@/lib/razorpay';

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

    // Parse request body
    const body = await request.json();
    const { amount, currency, receipt, notes } = body;

    // Validate required fields
    if (!amount || !receipt) {
      return NextResponse.json(
        { error: 'Amount and receipt are required' },
        { status: 400 }
      );
    }

    // Check if Razorpay is configured
    if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID?.includes('YOUR_KEY')) {
      return NextResponse.json(
        { error: 'Payment gateway not configured. Please contact support.' },
        { status: 503 }
      );
    }

    // Create order with user metadata
    const order = await createOrder({
      amount: Math.round(amount * 100), // Convert to paise (INR smallest unit)
      currency: currency || 'INR',
      receipt,
      notes: {
        userId: session.user.id,
        userEmail: session.user.email || '',
        ...notes,
      },
    });

    return NextResponse.json({
      success: true,
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    console.error('Create order error:', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to create order',
      },
      { status: 500 }
    );
  }
}
