// =====================================================
// FASHION STORE DEMO — Analytics.js
// Google Analytics GA4 Event Tracking Helpers
// Replace G-XXXXXXXXXX with your actual Measurement ID
// =====================================================

// ---- GA4 Measurement ID (replace with yours) -------
const GA_MEASUREMENT_ID = 'G-5T3P3HH7Y2';

// ---- Load GA4 Script Dynamically (if not in <head>) -
(function loadGA4() {
  if (typeof gtag === 'function') return; // already loaded
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function() { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: true,        // auto page_view on every page
    cookie_flags: 'SameSite=None;Secure',
    anonymize_ip: true
  });
  console.log('[GA4] Loaded with ID:', GA_MEASUREMENT_ID);
})();

// =====================================================
// Core Event Tracker Helper
// Usage: trackEvent('event_name', { param: value })
// =====================================================
function trackEvent(eventName, params = {}) {
  if (typeof gtag !== 'function') {
    console.warn('[GA4] gtag not available yet, buffering:', eventName, params);
    return;
  }
  gtag('event', eventName, params);
  console.log('[GA4] Event:', eventName, params);  // helpful for dev/testing
}

// =====================================================
// EVENT DEFINITIONS
// Each function corresponds to a user action on site
// =====================================================

/**
 * EVENT 1: page_view
 * Fires automatically on every page load via gtag('config').
 * Tracks: page_title, page_location, page_path
 * When: User loads any page
 */
function trackPageView(title) {
  trackEvent('page_view', {
    page_title: title || document.title,
    page_location: window.location.href,
    page_path: window.location.pathname
  });
}

/**
 * EVENT 2: product_view (view_item in GA4 e-commerce)
 * When: User opens a Product Details page
 * Required params: item_id, item_name, price, item_category
 */
function trackProductView(product) {
  trackEvent('view_item', {
    currency: 'USD',
    value: product.price,
    items: [{
      item_id: String(product.id),
      item_name: product.name,
      item_category: product.category,
      price: product.price,
      quantity: 1
    }]
  });
  // Also fire custom event for flexibility
  trackEvent('product_view', {
    product_id: String(product.id),
    product_name: product.name,
    product_category: product.category,
    product_price: product.price
  });
}

/**
 * EVENT 3: add_to_cart
 * When: User clicks "Add to Cart" on product detail page
 * Required params: item_id, item_name, price, quantity, size
 */
function trackAddToCart(product, size, quantity) {
  trackEvent('add_to_cart', {
    currency: 'USD',
    value: product.price * quantity,
    items: [{
      item_id: String(product.id),
      item_name: product.name,
      item_category: product.category,
      price: product.price,
      quantity: quantity,
      item_variant: size
    }]
  });
}

/**
 * EVENT 4: begin_checkout
 * When: User clicks "Proceed to Checkout" on the Cart page
 * Required params: value, items[]
 */
function trackBeginCheckout(cartItems, total) {
  trackEvent('begin_checkout', {
    currency: 'USD',
    value: total,
    items: cartItems.map(i => ({
      item_id: String(i.productId),
      item_name: i.name,
      item_category: i.category,
      price: i.price,
      quantity: i.quantity,
      item_variant: i.size
    }))
  });
}

/**
 * EVENT 5: purchase_complete (purchase in GA4 e-commerce)
 * When: User clicks "Place Order" and order is confirmed
 * Required params: transaction_id, value, items[]
 */
function trackPurchase(orderId, cartItems, total, shipping = 9.99) {
  trackEvent('purchase', {
    transaction_id: orderId,
    value: total,
    tax: (total * 0.08).toFixed(2),
    shipping: shipping,
    currency: 'USD',
    items: cartItems.map(i => ({
      item_id: String(i.productId),
      item_name: i.name,
      item_category: i.category,
      price: i.price,
      quantity: i.quantity,
      item_variant: i.size
    }))
  });
  // Custom event alias for easy filtering
  trackEvent('purchase_complete', {
    order_id: orderId,
    order_total: total,
    item_count: cartItems.reduce((s, i) => s + i.quantity, 0)
  });
}

// =====================================================
// USER JOURNEY TRACKING
// Measures funnel progression across sessions
// =====================================================
function trackJourneyStep(step) {
  // Steps: 'home', 'shop', 'product', 'cart', 'checkout', 'confirmation'
  trackEvent('journey_step', { step_name: step });
  sessionStorage.setItem('last_journey_step', step);
}

// Export for use in HTML pages
window.AnalyticsHelper = {
  trackPageView,
  trackProductView,
  trackAddToCart,
  trackBeginCheckout,
  trackPurchase,
  trackJourneyStep,
  trackEvent
};
