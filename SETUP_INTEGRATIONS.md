# Paisa — Payment & Email Integration Setup Guide

> Quick start guide for Razorpay + ZeptoMail integrations

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Run Database Migration
1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Open **SQL Editor**
3. Open file: `supabase/migrations/002_payments.sql`
4. Paste the entire file → Click **Run**
5. You should see "Success" — all tables created

### Step 2: Add Your API Keys
Open `.env.local` and replace placeholders:

```bash
# Razorpay (from https://dashboard.razorpay.com/app/keys)
RAZORPAY_KEY_ID=rzp_test_your_actual_key
RAZORPAY_KEY_SECRET=your_actual_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

# ZeptoMail (from https://www.zeptomail.eu/)
ZEPTOMAIL_SEND_TOKEN=Zoho-enczapikey your_actual_token
ZEPTOMAIL_FROM_EMAIL=hello@yourdomain.com
ZEPTOMAIL_FROM_NAME=Paisa
```

### Step 3: Restart Dev Server
```bash
npm run dev
```

---

## 🧪 Testing

### Test Razorpay Integration
```bash
# Create a test order
curl -X POST http://localhost:3000/api/razorpay/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100,
    "currency": "INR",
    "receipt": "test_001",
    "notes": {
      "description": "Test payment"
    }
  }'
```

Expected response:
```json
{
  "success": true,
  "order": {
    "id": "order_xxxxx",
    "amount": 10000,
    "currency": "INR"
  },
  "keyId": "rzp_test_xxxxx"
}
```

### Test ZeptoMail Integration
```bash
# Send a test email (must be authenticated)
# Use your app's UI or API route directly
```

---

## 📋 API Routes Created

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/razorpay/create-order` | POST | Create new payment order |
| `/api/razorpay/verify` | POST | Verify payment signature |
| `/api/razorpay/webhook` | POST | Handle Razorpay webhooks |
| `/api/email/send` | POST | Send transactional email |

---

## 📁 Files Created

```
Paisa/
├── lib/
│   ├── razorpay.ts          # Razorpay server utilities
│   └── zeptomail.ts         # ZeptoMail email service + templates
├── app/api/
│   ├── razorpay/
│   │   ├── create-order/route.ts
│   │   ├── verify/route.ts
│   │   └── webhook/route.ts
│   └── email/send/route.ts
├── supabase/migrations/
│   └── 002_payments.sql     # Run this in Supabase!
├── docs/
│   └── FIREBASE_MIGRATION_GUIDE.md
├── .env.example              # Template for new setups
└── SETUP_INTEGRATIONS.md     # This file
```

---

## 🔧 Webhook Configuration (After Deployment)

Once deployed, configure Razorpay webhook:

1. Go to: https://dashboard.razorpay.com/app/webhooks
2. Create new webhook
3. URL: `https://YOUR_DOMAIN/api/razorpay/webhook`
4. Subscribe to events:
   - ✅ `payment_link.paid`
   - ✅ `payment.authorized`
   - ✅ `payment.captured`
   - ✅ `payment.failed`
5. Copy the webhook secret → Add to `.env.local`

---

## 💡 Usage Examples

### Create Payment from Frontend
```typescript
// In your component
const handlePayment = async () => {
  const response = await fetch('/api/razorpay/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: 499, // ₹499
      currency: 'INR',
      receipt: 'sub_pro_monthly_001',
      notes: {
        plan: 'pro',
        billingCycle: 'monthly',
      },
    }),
  });

  const { order, keyId } = await response.json();

  // Open Razorpay Checkout
  const options = {
    key: keyId,
    amount: order.amount,
    currency: order.currency,
    name: 'Paisa',
    description: 'Pro Plan Subscription',
    order_id: order.id,
    handler: async (response: any) => {
      // Verify payment
      await fetch('/api/razorpay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        }),
      });
    },
  };

  const razorpay = new (window as any).Razorpay(options);
  razorpay.open();
};
```

### Send Email from Server
```typescript
// In your server action or API route
import { sendEmail, createPaymentReceiptEmail } from '@/lib/zeptomail';

const { html, text } = createPaymentReceiptEmail({
  userName: 'John Doe',
  amount: 499,
  currency: 'INR',
  paymentId: 'pay_xxxxx',
  date: new Date().toLocaleDateString(),
});

await sendEmail({
  to: 'john@example.com',
  subject: 'Payment Receipt - Paisa',
  htmlContent: html,
  textContent: text,
});
```

---

## 🎨 Email Templates Available

1. **Payment Receipt** (`createPaymentReceiptEmail`)
   - Superior Shiny v2.2 design
   - EN/DE bilingual
   - Includes: amount, transaction ID, date

2. **Team Invite** (`createTeamInviteEmail`)
   - Superior Shiny v2.2 design
   - EN/DE bilingual
   - Includes: invite link, workspace name

---

## ⚠️ Important Notes

### Security
- ✅ All webhook signatures are verified (HMAC-SHA256)
- ✅ Payment signatures verified before processing
- ✅ ZeptoMail token properly prefixed and trimmed
- ⚠️ Never commit `.env.local` or `firebase-admin.json`

### Idempotency
- ✅ Payment webhook handlers check for duplicate processing
- ✅ Payment verification prevents duplicate inserts

### Error Handling
- ✅ All API routes return proper HTTP status codes
- ✅ Missing credentials return 503 (Service Unavailable) instead of crashing

---

## 📚 Documentation

- [Razorpay Docs](https://razorpay.com/docs/)
- [ZeptoMail Docs](https://www.zeptomail.com/help/api-documentation)
- [Firebase Migration Guide](./docs/FIREBASE_MIGRATION_GUIDE.md)
- [CORE_INTELLIGENCE Standards](../CORE_INTELLIGENCE/STANDARDS/)

---

*Last Updated: 2026-04-12*
