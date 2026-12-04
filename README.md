<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/hero-dark.svg">
  <img src="docs/hero-light.svg" alt="Ember & Oak: Full-stack storefront for a specialty coffee roaster: faceted shop, Stripe checkout, subscriptions and an editorial, motion-rich design." width="100%">
</picture>

<p align="center">
  <a href="#-quick-start"><img src="https://img.shields.io/badge/Quick_start-30363d?style=for-the-badge" alt="Quick start"></a>
  <br>
  <img src="https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js"> <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React"> <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"> <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python">
</p>

<table>
  <tr>
    <td width="50%" valign="top">🔎&nbsp; <b>Faceted shop:</b> multi-select filters with live option counts, a price slider, search and filter chips</td>
    <td width="50%" valign="top">🧾&nbsp; <b>Checkout you can't tamper with:</b> prices, shipping and stock recalculated on the server in one transaction</td>
  </tr>
  <tr>
    <td width="50%" valign="top">💳&nbsp; <b>Stripe Checkout:</b> test mode with webhooks, or instant demo payments when no key is set</td>
    <td width="50%" valign="top">🔁&nbsp; <b>Subscriptions:</b> 10% off, any grind and schedule; skip, pause, swap or cancel from the account</td>
  </tr>
  <tr>
    <td width="50%" valign="top">🔐&nbsp; <b>Accounts:</b> JWT sign-in, wishlist that merges guest saves, address book, password reset</td>
    <td width="50%" valign="top">🎞️&nbsp; <b>Motion:</b> GSAP + Lenis smooth scroll, reveals and magnetic buttons, all off under reduced motion</td>
  </tr>
</table>

<h3 align="center">📸 Screens</h3>

<table>
  <tr>
    <td width="50%" align="center" valign="top"><a href="docs/screens/01-home.jpg"><img src="docs/screens/01-home.jpg" alt="Home: Full-bleed hero with a word-by-word reveal and count-up stats"></a><br><b>Home</b><br><sub>Full-bleed hero with a word-by-word reveal and count-up stats</sub></td>
    <td width="50%" align="center" valign="top"><a href="docs/screens/02-favourites.jpg"><img src="docs/screens/02-favourites.jpg" alt="Favourites: Draggable product carousel with quick add"></a><br><b>Favourites</b><br><sub>Draggable product carousel with quick add</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><a href="docs/screens/03-shop.jpg"><img src="docs/screens/03-shop.jpg" alt="Shop: Faceted filters with live counts, price slider and search"></a><br><b>Shop</b><br><sub>Faceted filters with live counts, price slider and search</sub></td>
    <td width="50%" align="center" valign="top"><a href="docs/screens/04-product.jpg"><img src="docs/screens/04-product.jpg" alt="Product: Tasting notes, roast meter and a subscribe-and-save option"></a><br><b>Product</b><br><sub>Tasting notes, roast meter and a subscribe-and-save option</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><a href="docs/screens/05-cart-drawer.jpg"><img src="docs/screens/05-cart-drawer.jpg" alt="Cart drawer: Slide-out cart with a free-shipping progress bar"></a><br><b>Cart drawer</b><br><sub>Slide-out cart with a free-shipping progress bar</sub></td>
    <td width="50%" align="center" valign="top"><a href="docs/screens/06-our-story.jpg"><img src="docs/screens/06-our-story.jpg" alt="Our story: Editorial sections with clip-path image reveals"></a><br><b>Our story</b><br><sub>Editorial sections with clip-path image reveals</sub></td>
  </tr>
</table>

<a id="-quick-start"></a>

<details>
<summary><b>🚀 Quick start</b></summary>

```bash
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate && python manage.py seed
python manage.py runserver 8000
```

```bash
cd frontend && npm install && npm run dev
```

Storefront on http://localhost:3000. Demo logins: `demo` / `demo12345` and `admin` / `admin12345` (can open `/admin/`). Run API tests with `python manage.py test`.

</details>

<details>
<summary><b>🧰 Tech stack</b></summary>

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP, Lenis |
| API | Django 5.2, Django REST Framework, SimpleJWT, django-filter |
| Payments | Stripe Checkout and Billing (test mode), demo mode without a key |
| Data | SQLite (dev), Django admin for catalogue and orders |

</details>

<details>
<summary><b>✨ All features</b></summary>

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

</details>

<details>
<summary><b>💳 Stripe test mode</b></summary>

1. Put your test secret key in the API environment: `STRIPE_SECRET_KEY=sk_test_...`
2. Forward webhooks: `stripe listen --forward-to localhost:8000/api/webhooks/stripe/`, then set `STRIPE_WEBHOOK_SECRET` to the `whsec_...` value it prints.
3. Pay with test card `4242 4242 4242 4242`.

Subscriptions use the same webhook endpoint. `stripe listen` forwards `invoice.paid` and `customer.subscription.deleted` along with checkout events.

Without a key, the checkout button reads "Place order" and orders are marked paid straight away.

</details>

<details>
<summary><b>🔌 API overview</b></summary>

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

</details>

<details>
<summary><b>🗂️ Project layout</b></summary>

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

</details>

<sub>Photography from [Unsplash](https://unsplash.com), used under the Unsplash License. Ember & Oak is a fictional brand.</sub>

<p align="right"><sub>Made by <a href="https://github.com/Zalbo-GJ">Zalbo</a> · more projects on my profile</sub></p>
