# Ember & Moshla — Restaurant Website

A dark, editorial-style restaurant website for a Savar, Dhaka restaurant, built with
plain **HTML, CSS and JavaScript** (no build step). Part of my web development portfolio.

**Live site:** https://rayhanislam09ri.github.io/ember-moshla-restaurant/

## Features

- Sticky header with announcement bar (text editable from the admin panel)
- Hero with animated plate, orbiting dishes and restaurant facts
- **Menu** — 15 dishes with live search, category filter chips
  (Biryani, Kebab & Grill, Curries, Breads & Rice, Drinks & Dessert),
  sort by price/name, 🌶️ spicy / 🥦 vegetarian badges + taste filter,
  ❤️ favourite dishes (persisted), dish detail modal with quantity picker,
  and a print-friendly menu layout (🖨️ Print menu button)
- **Online ordering** — cart drawer with quantity +/−, free-delivery
  progress bar, promo codes (`EMBER10` 10% off, `KACCHI50`, `FREEDEL`),
  delivery fee logic (free over ৳800), delivery time slot + order note,
  checkout form with Bangladeshi mobile validation and field highlighting,
  order ID generation, saved to `localStorage`
- **Table reservation** form with 30-day booking window, guest validation,
  occasion field and booking reference
- Meet-the-kitchen chef cards, kitchen gallery, guest testimonials and an
  FAQ accordion
- SEO meta + OpenGraph/Twitter cards + Restaurant JSON-LD schema,
  branded favicon/theme-color, skip link, focus-visible rings and
  reduced-motion support
- **AI Assistant chatbot** — floating chat with quick-question buttons; answers
  menu, price, delivery, promo codes, hours, address, booking (including
  cancel/change), delivery slots, catering, Wi-Fi and more questions
  from the live menu data, in English, Bangla and Roman Bangla. It can even
  add a dish to your order ("order kacchi")
- Contact/message form (messages land in the admin inbox)
- Scroll-reveal animations, fully responsive for phone, tablet and desktop

## Admin panel

Open **`admin.html`** (or the "Admin" link in the website header).

- Demo login — username: `admin`, password: `admin123`
- Dashboard stats: menu items, orders, order value, reservations, unread messages
- **Menu:** add / edit / delete dishes, mark sold out or available
- **Orders:** live search + status filter with result count; view customer,
  items, delivery slot, promo and note; change status
  (New → Preparing → On the way → Delivered / Cancelled);
  **export all orders to CSV** for Excel/Google Sheets
- **Reservations:** confirm / complete / cancel table bookings
- **Messages:** inbox with New / Read / Replied status
- **Settings:** announcement bar, opening hours, phone, address, delivery fee,
  free-delivery threshold — changes appear on the website immediately
- Reset button restores the original demo data

All data is stored in the browser's `localStorage`, so admin changes are
reflected on the website in the same browser.

## Project structure

```
ember-moshla-restaurant/
├── index.html      # Restaurant website
├── admin.html      # Admin panel (separate page, login required)
├── css/
│   └── style.css   # Dark charcoal + copper theme, responsive layout
├── js/
│   └── app.js      # Menu data, cart, forms, chatbot, admin logic
└── README.md
```

## How to run

Open `index.html` in any modern browser, or serve the folder:

```bash
npx serve .
```

## Tech used

- HTML5 semantic markup
- CSS3 — Grid, Flexbox, custom properties, keyframe animations, media queries
- Vanilla JavaScript — DOM rendering, cart state, form validation,
  keyword-based chat assistant, `localStorage` persistence

## Author

**Rayhan Islam** — BSc in Computer Science & Engineering (Final Year), Uttara University.
Portfolio project for frontend web development practice.
