# Whop Booking App 📅

A beautiful, Calendly-style booking app built for **Whop** with native payment integration, Google Calendar sync, GoHighLevel CRM, and Typeform questionnaires.

![Whop Booking App](https://via.placeholder.com/1200x600/0a0a0b/a855f7?text=Whop+Booking+App)

## ✨ Features

- 🎨 **Stunning UI** - Dark luxury design inspired by Whop.com
- 💳 **Whop Payments** - Native checkout integration via Whop API
- 📅 **Google Calendar Sync** - Real-time availability checking
- 🏢 **GoHighLevel Integration** - Auto-create contacts & trigger workflows
- 📝 **Typeform Integration** - Add qualification questionnaires
- 👥 **Round Robin** - Distribute bookings across your team
- 🔗 **Custom Links** - Beautiful, branded booking pages
- ⚡ **Fast** - Built with Next.js 14 & React Server Components

## 🚀 Quick Start

### 1. Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/whop-booking-app)

### 2. Set Up Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

### 3. Configure Your Whop App

1. Go to [Whop Developer Dashboard](https://whop.com/dashboard)
2. Create a new app
3. Set Base URL to your Vercel domain
4. Set App Path to `/experience/[experienceId]`
5. Copy your API keys to `.env.local`

### 4. Connect Integrations

- **Google Calendar**: Set up OAuth in Google Cloud Console
- **GoHighLevel**: Get your API key from GHL settings
- **Typeform**: Create forms and get your access token

## 📋 Environment Variables

| Variable | Description |
|----------|-------------|
| `WHOP_API_KEY` | Your Whop Company API key |
| `WHOP_APP_ID` | Your Whop App ID |
| `WHOP_COMPANY_ID` | Your Whop Company ID (starts with `biz_`) |
| `WHOP_BOOKING_PLAN_ID` | The plan ID for your booking product |
| `WHOP_WEBHOOK_SECRET` | Secret for validating webhooks |
| `GHL_API_KEY` | GoHighLevel API key |
| `GHL_LOCATION_ID` | Your GHL location ID |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `TYPEFORM_ACCESS_TOKEN` | Typeform API access token |

## 🏗️ Project Structure

```
whop-booking-app/
├── app/
│   ├── api/
│   │   ├── admin/          # Admin settings API
│   │   ├── auth/           # OAuth handlers
│   │   ├── booking/        # Booking CRUD
│   │   └── webhooks/       # Whop & Typeform webhooks
│   ├── book/[slug]/        # Public booking page
│   ├── booking/[id]/       # Success page
│   ├── dashboard/[id]/     # Admin dashboard
│   └── page.tsx            # Landing page
├── components/
│   ├── BookingWidget.tsx   # Main booking component
│   ├── CalendarPicker.tsx  # Date selection
│   ├── TimeSlotPicker.tsx  # Time slot selection
│   └── TypeformEmbed.tsx   # Typeform integration
├── lib/
│   ├── database.ts         # In-memory DB (replace in prod)
│   ├── gohighlevel.ts      # GHL API client
│   ├── google-calendar.ts  # Google Calendar API
│   ├── types.ts            # TypeScript definitions
│   ├── utils.ts            # Helper functions
│   └── whop.ts             # Whop API client
└── ...
```

## 🔧 How It Works

### Booking Flow

1. Customer visits your booking link
2. Selects available date/time (synced with Google Calendar)
3. Optionally completes Typeform questionnaire
4. Enters contact details
5. Redirected to Whop checkout for payment
6. On success:
   - Booking confirmed
   - Contact created in GoHighLevel
   - Calendar event created
   - Confirmation email sent

### Admin Dashboard

As a founder, you can:
- Set your available hours
- Connect Google Calendar for real-time sync
- Enable Typeform questionnaires
- Set up round-robin for your team
- Generate custom booking links
- Set pricing (or make it free)

## 🔄 Webhooks

Set up these webhook URLs in their respective platforms:

| Platform | Webhook URL |
|----------|-------------|
| Whop | `https://your-domain.com/api/webhooks/whop` |
| Typeform | `https://your-domain.com/api/webhooks/typeform` |

## 🎨 Customization

### Styling

The app uses Tailwind CSS with custom Whop-inspired colors:

```css
/* tailwind.config.ts */
colors: {
  'whop-black': '#0a0a0b',
  'whop-dark': '#111113',
  'whop-accent': '#a855f7',
  // ...
}
```

### Branding

Update the following for your brand:
- Logo in components
- Colors in `tailwind.config.ts`
- Meta tags in `app/layout.tsx`

## 📈 Production Checklist

Before going live:

- [ ] Replace in-memory database with PostgreSQL/MongoDB
- [ ] Set up proper authentication (NextAuth.js)
- [ ] Configure webhook secrets
- [ ] Set up error monitoring (Sentry)
- [ ] Add rate limiting
- [ ] Test payment flows
- [ ] Set up email notifications (SendGrid/Resend)

## 🛠️ Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📚 API Reference

### Create Booking

```typescript
POST /api/booking/{settingsId}/create
{
  "name": "John Smith",
  "email": "john@example.com",
  "phone": "+1234567890",
  "startTime": "2024-01-15T10:00:00Z",
  "endTime": "2024-01-15T10:30:00Z",
  "notes": "Optional notes"
}
```

### Get Available Slots

```typescript
GET /api/booking/{settingsId}/slots?date=2024-01-15
```

## 🤝 Contributing

Contributions welcome! Please read our contributing guidelines.

## 📄 License

MIT License - feel free to use this for your Whop business!

## 💜 Built for Whop

This app was built specifically for the Whop ecosystem. If you're building on Whop, check out their [developer docs](https://docs.whop.com).

---

Made with 💜 for Whop founders
