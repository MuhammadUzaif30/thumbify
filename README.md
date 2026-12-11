<div align="center">

# Thumblify

**AI thumbnail generator for YouTube creators.** Describe your video, pick a style, and get a ready-to-use thumbnail in seconds.

[**Live demo →**](https://thumblify.duckdns.org)

![CI/CD](https://github.com/MuhammadUzaif30/thumbify/actions/workflows/deploy.yml/badge.svg)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

<br/>

<img src="docs/screenshots/home.png" alt="Thumblify home page" width="900" />

</div>

---

## Screenshots

| Generate a thumbnail | Your gallery |
|---|---|
| <img src="docs/screenshots/generate.png" alt="Generate page with a finished thumbnail" /> | <img src="docs/screenshots/gallery.png" alt="My Generations gallery with search, filters and usage meter" /> |

| Plans & pricing | Log in or sign up with Google |
|---|---|
| <img src="docs/screenshots/pricing.png" alt="Pricing plans" /> | <img src="docs/screenshots/login.png" alt="Login page with Sign in with Google" /> |

## Features

- **AI generation:** title + optional prompt → thumbnail, using Cloudflare Workers AI (FLUX.1 schnell)
- **Styles and formats:** 5 styles, 8 color palettes, and 3 sizes (16:9 for YouTube, 1:1 for posts, 9:16 for Shorts)
- **My Generations:** a gallery with search, style and size filters, sorting, download, and a YouTube-style preview
- **Daily limits:** a live usage meter with a reset countdown; limits depend on the plan
- **Subscriptions:** Stripe Checkout, the customer portal, and signed webhooks
- **Authentication:** email and password, or **Sign in with Google**
- **Polished UI:** Tailwind CSS 4 and Motion animations, a responsive layout, and an FAQ, contact, pricing and billing pages

| Plan | Price | Thumbnails / day |
|---|---|---|
| Free | $0 | 10 |
| Basic | $29 / month | 25 |
| Pro | $79 / month | 60 |
| Enterprise | $199 / month | 150 |

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite 7, TypeScript, Tailwind CSS 4, Motion, React Router 7, Axios |
| Backend | Node.js 24, Express 5, TypeScript, Mongoose 9, express-session (stored in MongoDB) |
| Security | helmet, express-rate-limit, zod validation, bcrypt, Mongo `sanitizeFilter`, session regeneration |
| Services | MongoDB Atlas, Cloudflare Workers AI, Stripe, Google Identity Services |
| Deployment | Docker (multi-stage), Docker Compose, Caddy (automatic HTTPS), AWS EC2, GitHub Actions |

## Architecture

```
Browser ──HTTPS──▶ Caddy (web container) ──┬─ /            → React build (SPA)
                                           └─ /api, /images, /health → Express API (api container)
                                                                          ├─ MongoDB Atlas (users, thumbnails, sessions)
                                                                          ├─ Cloudflare Workers AI (image generation)
                                                                          ├─ Stripe (checkout, portal, webhooks)
                                                                          └─ Docker volume (generated images)
```

The client and API share one domain, so the session cookie is first-party and production needs no CORS setup.

```
├── client/               React app (Vite)
│   └── src/              pages, sections, components, hooks, context, data
├── server/               Express API (TypeScript)
│   ├── configs/          env checks, database, session, rate limits, plans, Stripe, Google
│   ├── controllers/      auth, thumbnails, user, billing
│   ├── models/           User, Thumbnail
│   ├── routes/           /api/auth, /api/thumbnail, /api/user, /api/billing
│   ├── services/         daily usage and quota
│   └── validation/       zod schemas
├── deploy/               Caddyfile, deploy script and AWS runbook
├── docker-compose.yml    production stack (api + web)
└── .github/workflows/    CI/CD
```

## Getting started

### Prerequisites

- Node.js 24+
- A MongoDB connection string (for example a free [Atlas](https://www.mongodb.com/atlas) cluster)
- A Cloudflare account ID and an API token with the **Workers AI** permission

### 1. Clone and install

```bash
git clone https://github.com/MuhammadUzaif30/thumbify.git
cd thumbify
cd server && npm install
cd ../client && npm install
```

### 2. Configure

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `server/.env`. Every variable is explained in [`server/.env.example`](server/.env.example). The required ones are:

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `SESSION_SECRET` | a long random string, for example from `openssl rand -hex 32` |
| `CF_ACCOUNT_ID`, `CF_API_TOKEN` | Cloudflare Workers AI credentials |

Optional:

| Variable | Enables |
|---|---|
| `GOOGLE_CLIENT_ID` | the "Sign in with Google" button ([setup](#google-sign-in)) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | paid plans ([setup](#stripe-payments)) |
| `DAILY_GENERATION_LIMIT` | the Free plan's daily limit (default 10) |

Without the optional variables, the app runs normally: the Google button is hidden and payments are switched off.

### 3. Run

```bash
# terminal 1: API on http://localhost:3000
cd server && npm run server

# terminal 2: client on http://localhost:5173
cd client && npm run dev
```

## Optional integrations

### Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com), set up the OAuth consent screen with the **External** audience. Publish it, or add test users.
2. Create an OAuth client of type **Web application**. Under **Authorized JavaScript origins**, add `http://localhost`, `http://localhost:5173` and your production URL.
3. Set `GOOGLE_CLIENT_ID` in `server/.env`. The client secret isn't needed: the server verifies Google's ID token.

### Stripe payments

1. In [Stripe](https://dashboard.stripe.com), use **test mode** and copy the secret key into `STRIPE_SECRET_KEY`.
2. Forward webhooks to your machine with the [Stripe CLI](https://docs.stripe.com/stripe-cli), and put the `whsec_…` it prints into `STRIPE_WEBHOOK_SECRET`:
   ```bash
   stripe listen --events checkout.session.completed,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted --forward-to localhost:3000/api/billing/webhook
   ```
3. Save the customer portal settings once (**Settings → Billing → Customer portal**).
4. Pay with the test card `4242 4242 4242 4242`, any future date and any CVC.

In production, create a webhook endpoint for `https://<your-domain>/api/billing/webhook` in the dashboard with the same four events, and use its signing secret.

## API overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register`, `/api/auth/login` | email and password auth (rate limited) |
| `POST` | `/api/auth/google` | sign in with a Google ID token |
| `GET` | `/api/auth/verify` | current user |
| `POST` | `/api/auth/logout` | end the session |
| `POST` | `/api/thumbnail/generate` | generate a thumbnail (daily quota and rate limit) |
| `DELETE` | `/api/thumbnail/delete/:id` | delete a thumbnail |
| `GET` | `/api/user/thumbnails`, `/api/user/thumbnail/:id` | the user's thumbnails |
| `GET` | `/api/user/usage` | generations used and left today |
| `GET` | `/api/billing` | the user's plan and the plans on offer |
| `POST` | `/api/billing/checkout`, `/api/billing/portal` | Stripe Checkout and customer portal |
| `POST` | `/api/billing/webhook` | Stripe webhook (signature verified) |
| `GET` | `/health` | health check, including the database connection |

## Deployment

The app is deployed as two containers behind Caddy, which obtains and renews the HTTPS certificate automatically:

```bash
docker compose up -d --build
```

- [`deploy/README.md`](deploy/README.md) is a step-by-step runbook for a single AWS EC2 instance: domain, security group, Atlas network access, backups and monitoring.
- GitHub Actions builds the client and server on every pull request. Pushes to `main` are released to the `production` branch.

## Security

- Sessions are stored in MongoDB, use `httpOnly` cookies (`Secure` in production) and are regenerated on login.
- Passwords are hashed with bcrypt (8–72 bytes). All request bodies are validated with zod, and MongoDB query injection is blocked with `sanitizeFilter`.
- Login, registration, generation and the API as a whole are rate limited. Security headers come from helmet.
- Prices and plan limits live on the server. A plan only changes through a Stripe webhook with a verified signature.
- Secrets are read from environment variables only and validated at startup.

## License

All rights reserved. No license has been chosen yet.
