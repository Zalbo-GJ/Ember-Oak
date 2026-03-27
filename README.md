# Ember & Oak: full-stack ecommerce demo

A storefront for a fictional specialty coffee roaster, built as a portfolio project.

**Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4
**Backend:** Django 5.2, Django REST Framework, SimpleJWT, django-filter
**Payments:** Stripe Checkout (test mode), with a built-in demo mode when no key is set

## Features

- Faceted shop filters that apply instantly: multi-select category, origin, process and roast level, a two-thumb price slider, an in-stock switch, debounced search, active-filter chips and a mobile bottom sheet. Option counts update with every other active filter (`/api/products/facets/`)
- Product pages with origin and tasting notes, star ratings, reviews and related products
- Cart kept in `localStorage`, with stock-aware quantities and a free-shipping threshold
- JWT sign-up and sign-in with automatic token refresh
- Checkout that recalculates prices, shipping and stock on the server inside a database transaction, so the client can't change the price it pays
- Stripe Checkout and webhook handler, or instant "demo" payments for local runs
- Order history and order detail pages
- Django admin for managing products, stock, categories and order status (inline editing)
- Editorial, premium design: full-bleed photography, Fraunces display type, sticky transparent header, mobile menu
- Motion and interaction built with GSAP + Lenis: inertial smooth scrolling, word-by-word hero reveal with parallax and count-up stats, clip-path image reveals, magnetic buttons. All of it switches off under `prefers-reduced-motion`
- Slide-out cart drawer with a free-shipping progress bar, focus trapping and Escape to close
- Draggable product carousel (scroll-snap, arrow buttons, progress bar)
- Scroll-driven "farm to cup" story where the image crossfades as each step comes into focus
- Three-question coffee finder that recommends a coffee and adds it to the cart
- Hover-to-zoom product photography
- Product detail pages with tasting-note chips, roast-level meter, origin details and brew guides
- Newsletter sign-up stored in Django (`/api/newsletter/`)
- Wishlist: heart any product signed in or out. Guest saves live in the browser and merge into the account on sign-in, with optimistic updates and rollback
- Account area: profile editing, an address book with a default address that pre-fills checkout, password change, and email-based password reset (single-use tokens; emails print to the API console in development)
- Recently viewed products, kept per browser
- Coffee subscriptions at 10% off with free shipping: weekly, every 2 or every 4 weeks, any grind, 1–5 bags. Customers can skip, pause, resume, swap coffee or cancel from their account. Each delivery is a normal paid order. In demo mode the first bag ships straight away and `python manage.py process_subscriptions` (run daily) creates renewals. With Stripe, checkout uses Stripe Billing (`mode=subscription`), and the `checkout.session.completed`, `invoice.paid` and `customer.subscription.deleted` webhooks drive the lifecycle
- Optimised images via `next/image` (AVIF/WebP), with an illustrated SVG fallback for products without a photo
- API test suite covering pricing, shipping, stock limits, auth and order privacy

## Project layout

```
backend/            Django API
  config/           settings and root URLs
  accounts/         register, login (JWT), /me
  store/            models, serializers, viewsets, checkout service, seed command, tests
frontend/           Next.js storefront
  src/app/          routes: /, /shop, /products/[slug], /cart, /checkout, /orders, /login, /register
  src/lib/          API client, auth context, cart context
  src/components/   UI components
```

## Running locally

Requires Python 3.12+ and Node 22+.

### 1. API (http://localhost:8000)

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed        # demo catalog + users
python manage.py runserver 8000
```

Demo logins: `demo` / `demo12345` (customer) and `admin` / `admin12345` (staff, can open `/admin/`).

### 2. Storefront (http://localhost:3000)

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Tests

```bash
cd backend && python manage.py test
```

## Stripe test mode (optional)

1. Put your test secret key in the API environment: `STRIPE_SECRET_KEY=sk_test_...`
2. Forward webhooks: `stripe listen --forward-to localhost:8000/api/webhooks/stripe/`, then set `STRIPE_WEBHOOK_SECRET` to the `whsec_...` value it prints.
3. Pay with test card `4242 4242 4242 4242`.

Subscriptions use the same webhook endpoint. `stripe listen` forwards `invoice.paid` and `customer.subscription.deleted` along with checkout events.

Without a key, the checkout button reads "Place order" and orders are marked paid straight away.

## API overview

| Method | Endpoint | Notes |
| --- | --- | --- |
| GET | `/api/products/?search=&category=&origin=&process=&roast=&min_price=&max_price=&in_stock=&ordering=` | paginated; multi-value filters are comma-separated |
| GET | `/api/products/facets/` | option counts for the same filters |
| GET | `/api/products/{slug}/` | includes reviews |
| POST | `/api/products/{slug}/reviews/` | auth; one review per user |
| GET | `/api/categories/` | with product counts |
| POST | `/api/auth/register/`, `/api/auth/login/`, `/api/auth/refresh/` | JWT |
| GET, PATCH | `/api/auth/me/` | auth; username and staff flag are read-only |
| POST | `/api/auth/password/change/` | auth; checks the current password |
| POST | `/api/auth/password/reset/`, `/api/auth/password/reset/confirm/` | always 202 (doesn't reveal accounts); throttled |
| GET, POST, PATCH, DELETE | `/api/auth/addresses/` | auth; own addresses; one default |
| GET, POST, DELETE | `/api/wishlist/`, `/api/wishlist/{product_id}/` | auth; POST takes `product_id` or `product_ids` |
| GET, POST, PATCH | `/api/subscriptions/`, `/api/subscriptions/{id}/` | auth; coffee only; POST returns `redirect_url` |
| POST | `/api/subscriptions/{id}/skip/`, `pause/`, `resume/`, `cancel/` | auth; own subscriptions only |
| POST | `/api/orders/checkout/` | auth; returns `redirect_url` |
| GET | `/api/orders/`, `/api/orders/{id}/` | auth; own orders only |
| POST | `/api/newsletter/` | public |
| POST | `/api/webhooks/stripe/` | Stripe signature verified |

Product and category write endpoints are limited to staff users.

## Credits

Photography from [Unsplash](https://unsplash.com), used under the Unsplash License. Ember & Oak is a fictional brand.
