# Google Analytics GA4 — Complete Setup Guide
## Fashion Store Demo

---

## Step 1 — Create a GA4 Property

1. Go to [analytics.google.com](https://analytics.google.com) and sign in with your Google account.
2. Click **Admin** (gear icon, bottom-left).
3. Under **Account**, click **Create Account** (or use an existing account).
4. Under **Property**, click **Create Property**.
5. Enter:
   - **Property name**: `Fashion Store Demo`
   - **Reporting time zone**: Your local timezone
   - **Currency**: USD
6. Choose **Business details** → Select industry `Shopping` → business size.
7. Select goals: `Examine user behavior`, `Generate leads`, `Drive online sales`.
8. Click **Create** and accept the terms.

---

## Step 2 — Get Your Measurement ID

1. In Admin → Property column → click **Data Streams**.
2. Click **Add stream** → **Web**.
3. Enter your website URL (or `file:///` for local testing).
4. Enter stream name: `Fashion Store Web`.
5. Click **Create stream**.
6. Copy your **Measurement ID** — it looks like: `G-XXXXXXXXXX`.

---

## Step 3 — Add GA4 to the Website

The tracking code is already embedded in **every HTML page** of this site. You only need to replace the placeholder ID:

### Find & Replace the Placeholder

Open each of these files and replace `G-XXXXXXXXXX` with your real Measurement ID:

| File | Lines to update |
|------|----------------|
| `index.html` | Lines 8–12 |
| `shop.html` | Lines 8–12 |
| `product.html` | Lines 8–12 |
| `cart.html` | Lines 8–12 |
| `checkout.html` | Lines 8–12 |
| `confirmation.html` | Lines 8–12 |
| `contact.html` | Lines 8–12 |

Also update `js/analytics.js` line 5:
```js
const GA_MEASUREMENT_ID = 'G-YOUR_REAL_ID_HERE';
```

### Quick PowerShell Command (replaces all at once)
```powershell
Get-ChildItem -Path ".\fashion-store" -Filter "*.html" -Recurse |
  ForEach-Object {
    (Get-Content $_.FullName) -replace 'G-XXXXXXXXXX', 'G-YOUR_REAL_ID' |
    Set-Content $_.FullName
  }
```

---

## Step 4 — Add to Google Sites (Optional)

If embedding this site into Google Sites:

1. In Google Sites, go to **Site Settings** (gear icon).
2. Click **Analytics**.
3. Paste your Measurement ID `G-XXXXXXXXXX` into the field.
4. Click **Save**.

> **Note**: Google Sites only supports basic `page_view` tracking via this method. For custom events (`add_to_cart`, `purchase`, etc.), you must use the embedded HTML pages approach instead.

---

## Step 5 — Custom Event Reference

All events are pre-configured in `js/analytics.js`. Here's what each one tracks:

### Event 1: `page_view`
- **Fires**: Automatically on every page load (via `gtag('config', ...)`)
- **When**: User visits any page
- **GA4 category**: Standard event
- **Params**: `page_title`, `page_location`, `page_path`

### Event 2: `product_view` / `view_item`
- **Fires**: `AnalyticsHelper.trackProductView(product)`
- **When**: User opens a Product Details page
- **Triggered by**: Clicking any product card on Home or Shop pages
- **Params**: `item_id`, `item_name`, `item_category`, `price`

### Event 3: `add_to_cart`
- **Fires**: `AnalyticsHelper.trackAddToCart(product, size, qty)`
- **When**: User clicks "Add to Cart" on product detail page
- **Triggered by**: The "Add to Cart" button (after size selection)
- **Params**: `item_id`, `item_name`, `price`, `quantity`, `item_variant` (size)

### Event 4: `begin_checkout`
- **Fires**: `AnalyticsHelper.trackBeginCheckout(items, total)`
- **When**: User clicks "Proceed to Checkout" on the Cart page
- **Triggered by**: The checkout CTA button
- **Params**: `value`, `currency`, `items[]`

### Event 5: `purchase` / `purchase_complete`
- **Fires**: `AnalyticsHelper.trackPurchase(orderId, items, total, shipping)`
- **When**: User clicks "Place Order" and order is confirmed
- **Triggered by**: Checkout form submission success
- **Params**: `transaction_id`, `value`, `tax`, `shipping`, `items[]`

---

## Step 6 — Verify with Real-Time Dashboard

### Method A: GA4 Real-Time Report
1. Go to [analytics.google.com](https://analytics.google.com)
2. Select your property.
3. In the left sidebar → **Reports** → **Real-time**.
4. Open your website in another tab.
5. You should see:
   - Your visit appear under **Users in last 30 minutes**
   - **Event count by Event name** showing `page_view`
6. Navigate to Shop → Product → add to cart.
   - Watch `product_view`, `add_to_cart`, `begin_checkout` appear in real-time.

### Method B: Chrome DevTools Console
1. Open any page in Chrome.
2. Press `F12` → Console tab.
3. Every event logs: `[GA4] Event: event_name {params}` — verify params are correct.

### Method C: Google Analytics Debugger Extension
1. Install [GA Debugger](https://chrome.google.com/webstore/detail/google-analytics-debugger/jnkmfdileelhofjcijamephohjechhna) Chrome extension.
2. Enable it, then reload your page.
3. Console will show detailed GA4 hit information.

### Method D: DebugView
1. In GA4 Admin → **DebugView** (under Property).
2. Enable debug mode by adding `?debug_mode=1` to your URL.
3. Events appear in DebugView within seconds.

---

## Step 7 — Analytics Insights Explained

### Which Products Get the Most Views
- **Report**: Reports → Engagement → Events → filter by `view_item`
- **Insight**: Sort by event count. The `item_name` parameter shows which products are viewed most.
- **Action**: Feature high-view products on the Home page hero or "New Arrivals" section.

### Which Users Add Items to Cart
- **Report**: Filter by `add_to_cart` events → examine user segments (new vs returning, device type, location)
- **Insight**: Compare `view_item` count vs `add_to_cart` count = **Product-to-Cart Rate**. Low rate → improve product page content or pricing.

### How Many Users Reach Checkout
- **Funnel**: Explorations → Funnel Exploration → set steps:
  1. `page_view` (page = `/shop.html`)
  2. `view_item`
  3. `add_to_cart`
  4. `begin_checkout`
  5. `purchase`
- **Insight**: See drop-off at each step. Cart → Checkout drop-off typically indicates friction in checkout process.

### Typical User Journey
```
Home (index.html)
  ↓  page_view fires
Shop (shop.html)
  ↓  page_view + filter_products
Product Detail (product.html?id=X)
  ↓  product_view / view_item fires
  ↓  [size selected, qty set]
Add to Cart button clicked
  ↓  add_to_cart fires → redirect to cart
Cart (cart.html)
  ↓  page_view fires; user reviews items
Proceed to Checkout clicked
  ↓  begin_checkout fires → redirect to checkout
Checkout (checkout.html)
  ↓  page_view fires; form fields filled
Place Order clicked
  ↓  purchase / purchase_complete fires → cart cleared
Order Confirmation (confirmation.html)
  ↓  page_view fires; journey_step: 'confirmation'
```

### Key Metrics to Track in GA4
| Metric | Where to Find | Target |
|--------|--------------|--------|
| Product view rate | Events → view_item | — |
| Cart conversion rate | add_to_cart ÷ view_item | > 15% |
| Checkout conversion | begin_checkout ÷ add_to_cart | > 60% |
| Purchase conversion | purchase ÷ begin_checkout | > 70% |
| Average order value | purchase → value param | — |
| Bounce rate (Home) | Reports → Engagement | < 60% |

---

## Hosting Options

| Option | Cost | Setup |
|--------|------|-------|
| **Open locally** | Free | Double-click `index.html` |
| **GitHub Pages** | Free | Push to repo, enable Pages |
| **Netlify** | Free | Drag & drop `fashion-store/` folder |
| **Vercel** | Free | `vercel deploy --prod` |
| **Google Sites** | Free | Embed HTML snippets per page |

---

*Fashion Store Demo — built with HTML, CSS, JS + GA4 Analytics*
