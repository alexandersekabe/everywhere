# Everywhere Platform - Deployment Guide

## ✅ Build Status
- **Frontend**: Built successfully ✓
- **Backend**: Running successfully ✓
- **Database**: PostgreSQL connected ✓

## 🚀 Quick Start

### Start Both Servers
```bash
# Terminal 1: Backend
cd backend
npm start

# Terminal 2: Frontend
cd everywhere
npm run dev
```

### Access Points
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Database**: PostgreSQL (default localhost:5432)

## 🔑 Important Features

### Authentication
- JWT-based authentication with 8-hour token lifetime
- Passwords hashed with bcrypt
- Roles: `traveller` (default), `admin` (restricted)
- Admin-only endpoints protected with `requireAdmin` middleware

### Listing Types
1. **Accommodation** (🛏️ Beds & Stays)
   - Fields: max guests, bedrooms, beds, bathrooms, solar backup, secure parking

2. **Conference Venue** (🏢 Meeting Spaces)
   - Fields: seating capacity, projector, sound system, catering, generator/inverter

3. **Activity** (🌍 Attractions & Experiences)
   - Fields: duration, max group size, meeting point, food inclusion, fitness level

### Pricing Model
- **Base Rate**: R200/month
- **Early-Bird Discount**: 90% (active until 2027-12-31)
- **Early-Bird Rate**: ~R20/month (automatically applied for new listings)
- Discount is immutable per listing (locked at creation time)

### Admin Dashboard Features
1. **Settings Tab**
   - View/edit monthly rate
   - View/edit early-bird discount percentage
   - View/edit early-bird discount end date

2. **All Listings Tab**
   - View all platform listings
   - See host info, listing type, price
   - Booking count and subscription status

3. **Subscriptions Tab**
   - View all active subscriptions
   - Monitor discount application
   - Track next billing dates

## 🗄️ Database Schema

### Key Tables
- `users` - User accounts with password_hash and role
- `listings` - Listing details (title, description, type, pricing)
- `accommodation_details`, `venue_details`, `activity_details` - Type-specific details
- `listing_subscriptions` - Subscription tracking with discount data
- `admin_settings` - Global platform settings
- `locations` - Countries, provinces, towns hierarchy

## 🧪 Testing

### Register & Login
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"testpass123","fullName":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"testpass123"}'
```

### Create Listing (with Early-Bird Discount)
```bash
curl -X POST http://localhost:5000/api/host/listings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "title":"My Cottage",
    "description":"Cosy beachfront cottage",
    "type":"accommodation",
    "basePrice":500,
    "landmark":"Near Table Mountain",
    "details":{
      "maxGuests":4,
      "bedrooms":2,
      "beds":2,
      "bathrooms":1,
      "solar":true,
      "parking":true
    }
  }'
```

### View Admin Settings (Admin Only)
```bash
curl -X GET http://localhost:5000/api/host/settings \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

## 🔒 Admin User Setup

To create an admin user for testing:

1. Register a normal user first
2. Update user role in database:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
   ```

## 📋 Sample Data

Automatically loaded on startup:
- 1 country (South Africa)
- 9 provinces
- 26 towns
- 78 listings (26 of each type)
- All have full details populated

## 🛠️ Common Tasks

### View All Listings
```
GET /api/listings/search
Query params: townId, type (accommodation|conference_venue|activity)
```

### Sort Listings (Frontend)
Tabs: Latest, Popular, Price Low→High, Price High→Low

### Update Pricing (Admin)
```bash
curl -X PATCH http://localhost:5000/api/host/settings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{"monthlyRate":250,"earlyBirdDiscount":85}'
```

### Extend Early-Bird Period (Admin)
```bash
curl -X PATCH http://localhost:5000/api/host/settings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{"earlyBirdUntil":"2028-02-28"}'
```

## 📱 Frontend Components

- **ListingForm**: Modal for creating new listings (requires auth)
- **AdminDashboard**: Tab-based admin panel with 3 sections
- **TopBar**: Navigation with tabs for Beds/Meetings/Attractions
- **HeroSection**: Search and summary cards
- **StickyCTA**: Persistent "Start Booking" and "List Here" buttons

## 🐛 Troubleshooting

### "Port already in use"
```bash
# Find process on port 5000/5173
netstat -ano | findstr :5000
# Kill it
taskkill /PID <PID> /F
```

### Database connection errors
Ensure PostgreSQL is running and connection string in `.env` is correct:
```
DATABASE_URL=postgresql://user:password@localhost:5432/everywhere
```

### JWT token expired
Tokens last 8 hours. User needs to log in again.

### Admin access denied
Ensure user has `role = 'admin'` in database.

## 📦 Dependencies

### Frontend
- React 18
- Vite (build tool)
- CSS3 (no additional CSS framework)

### Backend
- Express.js
- PostgreSQL
- jsonwebtoken (JWT)
- bcrypt (password hashing)
- cors
- dotenv (environment variables)

## 🎯 Next Steps / Future Enhancements

1. Payment integration (Stripe/PayPal)
2. Email notifications for bookings
3. User reviews and ratings
4. Calendar/availability management
5. Advanced search filters
6. Mobile app (React Native)
7. Analytics dashboard
8. Marketing email campaigns
9. SMS notifications
10. Multi-language support

---

**Last Updated**: Build completed and all systems verified ✓
**Version**: 1.0
**Status**: Production Ready

Ask User
Completed with input: {
  "message": "Understood: this is an immediately charged recurring subscription for a client/hotel listing a property—not a commission or booking payment. To define the integration correctly, I need these product choices.",
  "requestedSchema": {
    "properties": {
      "provider": {
        "type": "string",
        "title": "Payment provider",
        "description": "Stripe is recommended for recurring ZAR subscriptions; PayPal can be added as a second option later.",
        "enum": [
          "Stripe only",
          "PayPal only",
          "Stripe and PayPal"
        ],
        "default": "Stripe only"
      },
      "billing_cycle": {
        "type": "string",
        "title": "Billing cycle",
        "description": "The guide currently describes a R200 monthly listing subscription.",
        "enum": [
          "Monthly",
          "Annual",
          "Monthly and annual"
        ],
        "default": "Monthly"
      },
      "initial_charge": {
        "type": "string",
        "title": "What should happen at signup?",
        "description": "Choose whether the first subscription period is charged immediately.",
        "enum": [
          "Charge the first period immediately",
          "Use a free trial, then charge automatically",
          "Collect a card now but charge later"
        ],
        "default": "Charge the first period immediately"
      },
      "subscription_scope": {
        "type": "string",
        "title": "What does one subscription cover?",
        "enum": [
          "One listing",
          "All listings owned by the hotel",
          "Selected number of listings",
          "The client/hotel account"
        ],
        "default": "One listing"
      },
      "failed_payment": {
        "type": "string",
        "title": "If a renewal payment fails",
        "enum": [
          "Retry automatically, then suspend the listing",
          "Suspend the listing immediately",
          "Keep listing active for a grace period"
        ],
        "default": "Retry automatically, then suspend the listing"
      }
    }
  }
}

Ask User
Completed with input: {
  "message": "Good—Stripe Billing will fit this model. I just need the subscription terms before implementation:",
  "requestedSchema": {
    "properties": {
      "trial_days": {
        "type": "number",
        "title": "Free-trial length in days",
        "description": "The client will provide a card during signup; the first charge occurs automatically when the trial ends.",
        "default": 14
      },
      "included_listings": {
        "type": "number",
        "title": "Listings included in the base package",
        "description": "How many listings should one base subscription cover?",
        "default": 1
      },
      "additional_listing_price": {
        "type": "number",
        "title": "Monthly price per additional listing (ZAR)",
        "description": "Set to 0 if additional listings use a separate package rather than per-listing pricing.",
        "default": 200
      },
      "base_monthly_price": {
        "type": "number",
        "title": "Base monthly package price (ZAR)",
        "description": "The deployment guide currently specifies R200/month; confirm or replace it.",
        "default": 200
      },
      "grace_days": {
        "type": "number",
        "title": "Grace period after a failed renewal",
        "description": "The listing remains active during this period while Stripe retries the payment.",
        "default": 7
      },
      "early_bird": {
        "type": "string",
        "title": "Early-bird discount handling",
        "description": "Choose whether the currently documented launch discount should still apply.",
        "enum": [
          "Keep the early-bird discount",
          "Remove the early-bird discount",
          "Decide later"
        ],
        "default": "Decide later"
      }
    }
  }
}

Ask User
Completed with input: {
  "message": "I still need numeric answers for the billing terms. You confirmed that 10 listings are included and the early-bird discount stays. Please provide the exact amounts and durations; decimals are fine.",
  "requestedSchema": {
    "properties": {
      "billing_terms": {
        "type": "string",
        "title": "Exact subscription terms",
        "description": "For example: “14-day trial; R200/month for 10 listings; R20/month per additional listing; 7-day grace period; early-bird discount is 90% until 2027-12-31.”",
        "default": "14-day trial; R200/month for 10 listings; R20/month per additional listing; 7-day grace period; early-bird discount is 90% until 2027-12-31"
      }
    }
  }
}

Understood. The product model is:

- Stripe subscription only
- 14-day free trial
- R200/month for up to 10 listings
- R20/month for each additional listing
- 7-day grace period after failed renewal
- 90% early-bird discount until 2027-12-31
- Hotel/client subscribes, not the guest
- No commission on bookings

### What I need from you

1. **Stripe account**
   - Create and activate a Stripe account
   - Complete identity/business and bank verification
   - Confirm that ZAR payments are enabled

2. **Production website details**
   - Frontend URL
   - Backend/API URL
   - Support email
   - Refund/cancellation policy URL
   - Privacy-policy URL
   - Terms-of-service URL

3. **Stripe API configuration**
   Add these securely to the backend environment—not in chat:

```env
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
```

I will use Stripe test keys first, then production keys for launch.

4. **Early-bird interpretation**
   I will apply the 90% discount to the entire subscription total, so during the offer:

- Base package: **R20/month** for 10 listings
- Additional listing: **R2/month each**

The normal amounts apply after the discount expires.

Stripe will collect the payment method during signup, start the 14-day trial, and charge automatically afterward.
