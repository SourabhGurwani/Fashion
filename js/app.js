// =====================================================
// FASHION STORE DEMO — App.js
// Product data, cart logic, shared UI utilities
// =====================================================

// ------- Product Catalog Data -------
const PRODUCTS = [
  {
    id: 1,
    name: 'Minimalist Blazer',
    category: 'Jackets',
    price: 89.99,
    originalPrice: null,
    badge: 'New',
    image: 'images/product_blazer.png',
    description: 'Crafted from a premium cotton-linen blend, this relaxed blazer brings effortless polish to any look. Clean lines and minimal detailing make it the cornerstone of a modern wardrobe.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    unavailableSizes: [],
    tags: ['Jackets', 'New Arrivals']
  },
  {
    id: 2,
    name: 'Slim-Fit Trousers',
    category: 'Trousers',
    price: 59.99,
    originalPrice: 79.99,
    badge: 'Sale',
    image: 'images/product_trousers.png',
    description: 'Tailored slim-fit trousers in soft stretch gabardine. With a flat front and tapered leg, these trousers offer a refined silhouette from desk to dinner.',
    sizes: ['28', '30', '32', '34', '36'],
    unavailableSizes: ['28'],
    tags: ['Trousers', 'Sale']
  },
  {
    id: 3,
    name: 'Slip Dress',
    category: 'Dresses',
    price: 69.99,
    originalPrice: null,
    badge: 'New',
    image: 'images/product_dress.png',
    description: 'A timeless silken slip dress in warm sand. The adjustable straps and bias cut create a fluid, body-skimming drape — elegant alone or layered under a blazer.',
    sizes: ['XS', 'S', 'M', 'L'],
    unavailableSizes: [],
    tags: ['Dresses', 'New Arrivals']
  },
  {
    id: 4,
    name: 'Wool Overcoat',
    category: 'Coats',
    price: 149.99,
    originalPrice: null,
    badge: null,
    image: 'images/product_coat.png',
    description: 'A longline overcoat woven from a camel-tone wool blend. Relaxed shoulders and clean seaming give this coat an elevated, architectural feel built for the seasons.',
    sizes: ['S', 'M', 'L', 'XL'],
    unavailableSizes: [],
    tags: ['Coats']
  },
  {
    id: 5,
    name: 'Leather Sneakers',
    category: 'Footwear',
    price: 79.99,
    originalPrice: 99.99,
    badge: 'Sale',
    image: 'images/product_sneakers.png',
    description: 'Minimalist white leather sneakers with a cushioned sole and tonal stitching. Clean and versatile, these work equally well with tailored trousers or denim.',
    sizes: ['38', '39', '40', '41', '42', '43', '44'],
    unavailableSizes: ['38'],
    tags: ['Footwear', 'Sale']
  },
  {
    id: 6,
    name: 'Leather Tote Bag',
    category: 'Accessories',
    price: 129.99,
    originalPrice: null,
    badge: 'Bestseller',
    image: 'images/product_bag.png',
    description: 'A structured tote in vegetable-tanned cognac leather. Featuring a spacious main compartment, interior zip pocket, and robust leather handles — made to be used every day.',
    sizes: ['One Size'],
    unavailableSizes: [],
    tags: ['Accessories', 'Bestsellers']
  },
  {
    id: 7,
    name: 'Linen Shirt',
    category: 'Shirts',
    price: 49.99,
    originalPrice: null,
    badge: 'New',
    image: 'images/product_shirt.png',
    description: 'An oversized button-up in pure, stonewashed Irish linen. The relaxed silhouette, barrel cuffs and rounded hem make this the definitive warm-weather essential.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    unavailableSizes: [],
    tags: ['Shirts', 'New Arrivals']
  },
  {
    id: 8,
    name: 'Pleated Midi Skirt',
    category: 'Skirts',
    price: 54.99,
    originalPrice: 69.99,
    badge: 'Sale',
    image: 'images/product_skirt.png',
    description: 'A pleated midi skirt in a dusty sage poly-satin. The high waist and fluid pleats create beautiful movement with every step — from outdoor brunches to evening events.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    unavailableSizes: [],
    tags: ['Skirts', 'Sale']
  }
];

// ------- Cart Management -------
const Cart = {
  KEY: 'fashionstore_cart',

  get() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },

  save(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    this.updateBadge();
  },

  add(productId, size, quantity = 1) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return false;
    const items = this.get();
    const key = `${productId}_${size}`;
    const existing = items.find(i => i.key === key);
    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        key, productId, size, quantity,
        name: product.name,
        category: product.category,
        price: product.price,
        image: product.image
      });
    }
    this.save(items);
    trackEvent('add_to_cart', {
      currency: 'USD',
      value: product.price * quantity,
      items: [{ item_id: product.id, item_name: product.name, price: product.price, quantity }]
    });
    return true;
  },

  remove(key) {
    const items = this.get().filter(i => i.key !== key);
    this.save(items);
  },

  updateQty(key, qty) {
    if (qty < 1) { this.remove(key); return; }
    const items = this.get();
    const item = items.find(i => i.key === key);
    if (item) { item.quantity = qty; this.save(items); }
  },

  total() {
    return this.get().reduce((sum, i) => sum + i.price * i.quantity, 0);
  },

  count() {
    return this.get().reduce((sum, i) => sum + i.quantity, 0);
  },

  clear() {
    localStorage.removeItem(this.KEY);
    this.updateBadge();
  },

  updateBadge() {
    const count = this.count();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
      if (count > 0) {
        el.classList.add('bump');
        setTimeout(() => el.classList.remove('bump'), 300);
      }
    });
  }
};

// ------- Toast Notifications -------
function showToast(message, icon = '✓', duration = 3200) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon"></span><span class="toast-msg"></span><span class="toast-close" onclick="this.parentElement.classList.remove('show')">✕</span>`;
    document.body.appendChild(toast);
  }
  toast.querySelector('.toast-icon').textContent = icon;
  toast.querySelector('.toast-msg').textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), duration);
}

// ------- Page Loader -------
function hideLoader() {
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => loader.classList.add('hidden'), 300);
  }
}

// ------- Navbar Scroll Effect -------
function initNavbar() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  });
  // highlight active page
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
  // hamburger
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
    });
  }
}

// ------- Utility: Format Currency -------
function formatPrice(price) {
  return '$' + parseFloat(price).toFixed(2);
}

// ------- Generate Order Number -------
function generateOrderId() {
  return 'FS-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
}

// ------- Shared Navigation HTML -------
function getNavHTML(cartLink = 'cart.html') {
  return `
  <div id="page-loader"><div class="loader-logo">FASHION STORE</div></div>
  <nav class="navbar">
    <a href="index.html" class="nav-brand">Fashion Store</a>
    <ul class="nav-links">
      <li><a href="index.html">Home</a></li>
      <li><a href="shop.html">Shop</a></li>
      <li><a href="contact.html">Contact</a></li>
    </ul>
    <div class="nav-actions">
      <a href="${cartLink}" class="cart-icon-btn" id="cart-link" aria-label="Cart">
        🛍 Cart
        <span class="cart-count" style="display:none">0</span>
      </a>
      <div class="hamburger" id="hamburger" aria-label="Menu">
        <span></span><span></span><span></span>
      </div>
    </div>
  </nav>
  <div class="mobile-nav" id="mobile-nav">
    <a href="index.html">Home</a>
    <a href="shop.html">Shop</a>
    <a href="cart.html">Cart</a>
    <a href="contact.html">Contact</a>
  </div>`;
}

// ------- Shared Footer HTML -------
function getFooterHTML() {
  return `
  <footer>
    <div class="footer-grid">
      <div>
        <div class="footer-brand">Fashion Store</div>
        <p class="footer-tagline">Quality fashion for the modern wardrobe. Curated collections that marry form and function.</p>
      </div>
      <div class="footer-col">
        <h4>Shop</h4>
        <a href="shop.html">New Arrivals</a>
        <a href="shop.html">Women</a>
        <a href="shop.html">Men</a>
        <a href="shop.html">Accessories</a>
        <a href="shop.html">Sale</a>
      </div>
      <div class="footer-col">
        <h4>Help</h4>
        <a href="contact.html">Contact Us</a>
        <a href="#">Size Guide</a>
        <a href="#">Shipping Info</a>
        <a href="#">Returns</a>
      </div>
      <div class="footer-col">
        <h4>Company</h4>
        <a href="#">About Us</a>
        <a href="#">Sustainability</a>
        <a href="#">Careers</a>
        <a href="#">Press</a>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2026 Fashion Store Demo. All rights reserved.</p>
      <div class="social-links">
        <a href="#" class="social-link" aria-label="Instagram">📷</a>
        <a href="#" class="social-link" aria-label="Twitter">🐦</a>
        <a href="#" class="social-link" aria-label="Facebook">👍</a>
        <a href="#" class="social-link" aria-label="Pinterest">📌</a>
      </div>
    </div>
  </footer>`;
}

// ------- Init on DOMContentLoaded -------
document.addEventListener('DOMContentLoaded', () => {
  hideLoader();
  initNavbar();
  Cart.updateBadge();
});
