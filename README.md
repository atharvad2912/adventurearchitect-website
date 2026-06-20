# Adventure Architect

A premium, responsive flight-search product built with semantic HTML, modern CSS, and dependency-free JavaScript. Scripts use `defer` so interactions also work when the files are opened directly without a local server.

## Features

- Airport autocomplete with city, country, code, airport, recent searches, popular destinations, and trending routes
- Animated route swap, custom fare calendar, traveler/class controls, sorting, skeleton loading, and selectable flight cards
- Sticky fare summary with complete price breakdown
- Dark mode stored in `localStorage`
- Responsive navigation, accessible focus treatment, ARIA labels, keyboard dismissal, reduced-motion support, and high-contrast handling
- Upgrade, insurance, lounge, visa, tips, destinations, FAQ, newsletter, and footer sections
- Matching `404.html`
- Dedicated `login.html` with working local demo authentication, Back navigation, profile menu, and Logout redirect

## Run locally

No dependencies or paid APIs are required.

```text
python -m http.server 4173
```

Then open `http://localhost:4173`.

The main hero image is local at `assets/images/flight-hero.png`. Destination and cabin editorial images use free remote Unsplash URLs and load lazily where appropriate.

## Page flow

1. `index.html` — public login/home landing page
2. `dashboard.html` — protected main dashboard after login
3. `flights.html`, `hotels.html`, `airbnb.html`, `villas.html`, `buses.html`, `trains.html`, `cruise.html` — protected service pages

Opening a protected page while logged out redirects to `index.html`. Logout clears the local demo session and returns to `index.html`.

## Flight booking flow

Selecting any fare on `flights.html` now continues through:

`flight-details.html` → `seat-selection.html` → `payment.html` → `booking-confirmation.html`

Passenger and add-on pages remain available for compatibility but are skipped in the active flow. The demo stores flight, cabin, seat, optional add-ons, payment method, total paid, fare, and confirmation data in `localStorage`. Use coupon `ADVENTURE10` at checkout. Payment is simulated and never contacts a payment provider.

## Hotel booking module

The Hotels service now provides a complete isolated flow:

`hotels.html` → `hotel-details.html` → `hotel-addons.html` → `hotel-payment.html` → `hotel-confirmation.html`

It includes filters, sorting, map markers, hotel details, six room categories, optional extras, hotel-specific payment and fare calculations, printable invoice/voucher, and shareable booking confirmation. Hotel data uses separate `hotel*` localStorage keys and does not alter the flight module.
