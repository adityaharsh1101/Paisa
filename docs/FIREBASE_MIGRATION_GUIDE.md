# Firebase Migration Guide (Future Reference)

> **Current State**: Paisa uses **Supabase** for authentication and database. This document outlines what would be required if migrating to Firebase in the future.

---

## 📋 Overview

This guide documents the Firebase + Firestore integration strategy following **CORE_INTELLIGENCE Standards v2.2**. While not currently implemented, this provides a roadmap if the team decides to migrate from Supabase.

---

## 🔐 1. Authentication Migration

### Current (Supabase Auth)
- Google OAuth via Supabase
- Session management via `@supabase/ssr`
- RLS policies for data access

### Target (Firebase Auth)
- Google OAuth via Firebase Auth
- JWT token management
- Custom claims for org/role data

### Required Changes
```typescript
// Replace this (Supabase):
const { data: { session } } = await supabase.auth.getSession();

// With this (Firebase):
const user = auth.currentUser;
const token = await user?.getIdToken();
```

### Migration Steps
1. Install Firebase SDK: `npm install firebase firebase-admin`
2. Create `lib/firebase.ts` client initialization
3. Create `lib/firebase-admin.ts` server-side admin SDK
4. Migrate user accounts (export from Supabase, import to Firebase)
5. Update all middleware to use Firebase Auth
6. Test OAuth flows on localhost + production

---

## 🗃️ 2. Firestore Database Mapping

### Collection Structure (per CORE_INTELLIGENCE Standard)

| Firestore Collection | Current Supabase Table | Notes |
|---------------------|----------------------|-------|
| `users` | `members` + `auth.users` | CRM + profile data |
| `organisations` | `organisations` | Workspace data |
| `transactions` | `transactions` | Financial records |
| `payments` | `payments` | Razorpay transactions |
| `subscriptions` | `subscriptions` | Recurring plans |
| `invoices` | `invoices` | Billing documents |
| `email_logs` | `email_logs` | ZeptoMail tracking |
| `analytics` | *(new)* | Event tracking |
| `licenses` | *(new)* | Software/seat distribution |

### Required Fields per Collection

#### `users` Collection
```typescript
{
  id: string,
  email: string,
  displayName: string,
  photoURL: string,
  createdAt: Timestamp,
  lastLoginAt: Timestamp,
  orgId: string, // reference to organisations
  role: 'owner' | 'editor' | 'viewer',
}
```

#### `payments` Collection
```typescript
{
  id: string,
  orgId: string,
  userId: string,
  razorpay_payment_id: string,
  razorpay_order_id: string,
  amount: number,
  currency: string,
  status: 'pending' | 'authorized' | 'captured' | 'completed' | 'failed' | 'refunded',
  metadata: any,
  createdAt: Timestamp,
  capturedAt: Timestamp | null,
}
```

---

## 🔧 3. Firebase Functions (Server-Side Logic)

### Required Cloud Functions

| Function | Trigger | Purpose |
|----------|---------|---------|
| `onPaymentWebhook` | HTTP POST | Razorpay webhook handler |
| `onUserCreate` | Auth onCreate | Initialize user document |
| `onPaymentSuccess` | Firestore onCreate (payments) | Send receipt email via ZeptoMail |
| `onInviteSent` | Firestore onCreate (invites) | Send team invite email |

### Example: Payment Webhook Function
```typescript
import * as functions from 'firebase-functions';
import { getFirestore } from 'firebase-admin/firestore';
import { verifyWebhookSignature } from './razorpay';

export const onPaymentWebhook = functions
  .region('europe-west1')
  .https.onRequest(async (req, res) => {
    // Verify signature
    const signature = req.headers['x-razorpay-signature'] as string;
    const isValid = verifyWebhookSignature(JSON.stringify(req.body), signature);
    
    if (!isValid) {
      res.status(401).send('Invalid signature');
      return;
    }

    // Process payment
    const db = getFirestore();
    const { event, payload } = req.body;
    
    // Save to Firestore
    await db.collection('payments').add({
      // ... payment data
    });

    res.status(200).send({ success: true });
  });
```

---

## 🔑 4. Environment Variables (Firebase)

### Required Secrets
```bash
# Firebase Admin SDK
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxx@project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Firebase App Hosting (for runtime secrets)
# Run: firebase apphosting:secrets:set RAZORPAY_KEY_ID
# Run: firebase apphosting:secrets:set RAZORPAY_KEY_SECRET
# Run: firebase apphosting:secrets:set ZEPTOMAIL_SEND_TOKEN
```

### `apphosting.yaml` Configuration
```yaml
env:
  - variable: RAZORPAY_KEY_ID
    secret: RAZORPAY_KEY_ID
    availability:
      - RUNTIME
  - variable: RAZORPAY_KEY_SECRET
    secret: RAZORPAY_KEY_SECRET
    availability:
      - RUNTIME
  - variable: ZEPTOMAIL_SEND_TOKEN
    secret: ZEPTOMAIL_SEND_TOKEN
    availability:
      - RUNTIME
```

---

## 📦 5. Firebase SDK Installation

When ready to migrate:
```bash
npm install firebase firebase-admin
```

### `lib/firebase.ts` (Client-Side)
```typescript
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (!getApps().length) {
  initializeApp(firebaseConfig);
}

export const auth = getAuth();
export const db = getFirestore();
```

### `lib/firebase-admin.ts` (Server-Side)
```typescript
import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();
```

---

## ⚠️ 6. Migration Risks & Considerations

### High Risk
- **Data Migration**: Moving from PostgreSQL (Supabase) to Firestore (NoSQL) requires careful data mapping
- **Auth Migration**: Existing users would need to re-authenticate or use custom migration scripts
- **RLS Policies**: Firestore security rules work differently than Supabase RLS
- **Downtime**: Migration will require maintenance window

### Medium Risk
- **Query Differences**: Firestore has different query limitations (no complex joins)
- **Cost**: Firestore pricing model differs from Supabase
- **Learning Curve**: Team needs to learn Firestore patterns

### Recommended Approach
- **Keep Supabase** for now (it's working well)
- **Add Firebase Analytics** as a parallel integration for cross-project reporting
- **Migrate only if** there's a compelling reason (e.g., unified ecosystem with other projects)

---

## 📊 7. Current Architecture (Supabase - Production)

```
┌─────────────────────────────────────────┐
│           Next.js 14 App                │
│                                         │
│  ┌──────────────┐  ┌─────────────────┐ │
│  │  API Routes  │  │  Server Actions │ │
│  │              │  │                 │ │
│  │ • Razorpay   │  │ • Payments      │ │
│  │ • ZeptoMail  │  │ • Emails        │ │
│  └──────┬───────┘  └────────┬────────┘ │
└─────────┼───────────────────┼──────────┘
          │                   │
          ▼                   ▼
┌─────────────────────────────────────────┐
│          Supabase (PostgreSQL)          │
│                                         │
│  • Authentication (Google OAuth)        │
│  • Database (RLS policies)              │
│  • Real-time subscriptions              │
│                                         │
│  Tables:                                │
│  • organisations, members, categories   │
│  • transactions, transaction_splits     │
│  • payments, subscriptions, invoices    │
│  • email_logs, fx_rates                 │
└─────────────────────────────────────────┘
```

---

## 🚀 8. Next Steps (If Migrating)

1. **Install Firebase SDK**: `npm install firebase firebase-admin`
2. **Create Firebase project**: https://console.firebase.google.com
3. **Enable Google Auth**: Firebase Console → Authentication → Sign-in method
4. **Set up Firestore**: Create collections matching schema above
5. **Deploy Cloud Functions**: `firebase deploy --only functions`
6. **Test locally**: Use Firebase Emulator Suite
7. **Migrate users**: Export from Supabase → Import to Firebase
8. **Update middleware**: Replace Supabase auth checks with Firebase
9. **Deploy**: `firebase deploy` or use Firebase App Hosting

---

## 📚 9. References

- [CORE_INTELLIGENCE Firebase Standard](../../CORE_INTELLIGENCE/STANDARDS/FIREBASE_INTEGRATION_V2_2_STANDARD.md)
- [Firebase Admin SDK Docs](https://firebase.google.com/docs/admin/setup)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase App Hosting](https://firebase.google.com/docs/app-hosting)

---

*Last Updated: 2026-04-12 | Status: Documentation Only (Not Implemented)*
