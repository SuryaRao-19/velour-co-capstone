const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>VELOUR.CO — Capstone Project Documentation</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #111111;
    line-height: 1.55;
    font-size: 10.5pt;
    margin: 0;
  }
  .cover {
    border-bottom: 3px solid #111111;
    padding-bottom: 16px;
    margin-bottom: 20px;
  }
  .kicker {
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #555555;
    margin-bottom: 6px;
  }
  h1 {
    font-size: 22pt;
    font-weight: 800;
    letter-spacing: -0.02em;
    margin: 0 0 6px 0;
    text-transform: uppercase;
  }
  .subtitle {
    font-size: 11pt;
    color: #444444;
    margin: 0 0 12px 0;
  }
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    background: #F4F3F1;
    border: 1px solid #DFDDD8;
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 9pt;
  }
  .meta-label { font-size: 7.5pt; text-transform: uppercase; color: #666666; font-weight: 700; }
  .meta-val { font-weight: 700; color: #111111; margin-top: 2px; }
  h2 {
    font-size: 13pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    border-bottom: 1.5px solid #111111;
    padding-bottom: 4px;
    margin: 18px 0 8px 0;
    page-break-after: avoid;
  }
  p { margin: 0 0 8px 0; }
  ul { margin: 4px 0 10px 18px; padding: 0; }
  li { margin-bottom: 5px; }
  strong { font-weight: 700; }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 14px 0;
    font-size: 9.2pt;
    page-break-inside: avoid;
  }
  th, td {
    border: 1px solid #DCDAD5;
    padding: 6px 8px;
    text-align: left;
    vertical-align: top;
  }
  th {
    background: #111111;
    color: #FFFFFF;
    font-weight: 700;
    font-size: 8.5pt;
    text-transform: uppercase;
  }
  tr:nth-child(even) td { background: #FAF9F7; }
  .code {
    font-family: Consolas, monospace;
    background: #F0EEED;
    padding: 1px 4px;
    border-radius: 3px;
    font-size: 9pt;
  }
  .callout {
    background: #F4F3F1;
    border-left: 3.5px solid #111111;
    padding: 9px 12px;
    margin: 10px 0;
    font-size: 9.5pt;
  }
</style>
</head>
<body>
  <div class="cover">
    <div class="kicker">Web Development 3 &middot; Major Capstone Project</div>
    <h1>VELOUR.CO</h1>
    <p class="subtitle">Contemporary Editorial Fashion &amp; Apparel E-Commerce Platform (MERN Stack)</p>
    <div class="meta-grid">
      <div><div class="meta-label">Author</div><div class="meta-val">Surya Rao</div></div>
      <div><div class="meta-label">Domain</div><div class="meta-val">E-Commerce (Project 03)</div></div>
      <div><div class="meta-label">Architecture</div><div class="meta-val">MongoDB &middot; Express &middot; React &middot; Node</div></div>
      <div><div class="meta-label">Currency &amp; Tax</div><div class="meta-val">INR (&#8377;) &amp; 12% GST</div></div>
    </div>
    <div class="callout" style="margin-top:10px; margin-bottom:0;">
      <strong>GitHub Repository:</strong> <a href="https://github.com/SuryaRao-19/velour-co-capstone" style="color:#111111;">https://github.com/SuryaRao-19/velour-co-capstone</a><br/>
      <strong>Live Deployment:</strong> <a href="https://velour-commerce.vercel.app" style="color:#111111;">https://velour-commerce.vercel.app</a>
    </div>
  </div>

  <h2>1. Project Idea &amp; Story</h2>
  <p>
    <strong>VELOUR.CO</strong> was conceived to bridge the gap between generic CRUD student stores and modern direct-to-consumer (D2C) fashion flagships tailored for Indian shoppers. Rather than building a plain catalog, the storefront adopts a high-contrast monochrome and warm stone visual language (<span class="code">#F2F0F1</span> / <span class="code">#F0EEED</span>) paired with expressive typography (<em>Syne</em> + <em>Plus Jakarta Sans</em>) and tactile product inspection workflows.
  </p>
  <p>
    Every commercial rule is localized for Indian e-commerce: all 32 curated garments are priced in <strong>Indian Rupees (&#8377;)</strong> formatted via <span class="code">en-IN</span> grouping, express delivery becomes complimentary at <strong>&#8377;2,999</strong> (&#8377;149 below threshold), invoices calculate <strong>12% GST</strong>, and checkout validates 6-digit Indian PIN codes alongside <span class="code">+91</span> mobile numbers with UPI (GPay / PhonePe), Razorpay Sandbox Card, and Cash on Delivery (COD) options.
  </p>

  <h2>2. Technology Stack</h2>
  <table>
    <thead>
      <tr><th style="width:22%">Layer</th><th>Technologies &amp; Libraries Used</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Frontend</strong></td><td>React 19, React Router DOM v7, Vite 6, Tailwind CSS v4, Framer Motion (<span class="code">ScrollReveal</span>, <span class="code">AnimatePresence</span>), Lenis smooth scroll, Lucide React, Zod, Sonner</td></tr>
      <tr><td><strong>Backend</strong></td><td>Node.js, Express.js REST API, custom <span class="code">asyncHandler</span> wrapper, JWT Bearer Auth, Bcryptjs password hashing, Zod request schemas, CORS, Morgan</td></tr>
      <tr><td><strong>Database</strong></td><td>MongoDB with Mongoose 8 ODM across 6 collections (<span class="code">User</span>, <span class="code">Category</span>, <span class="code">Product</span>, <span class="code">Cart</span>, <span class="code">Review</span>, <span class="code">Order</span>)</td></tr>
      <tr><td><strong>Testing &amp; Deploy</strong></td><td>Supertest + <span class="code">mongodb-memory-server</span> (9 integration tests), <span class="code">oxlint</span> static checks, Vercel serverless deployment config (<span class="code">vercel.json</span> + <span class="code">api/index.js</span>)</td></tr>
    </tbody>
  </table>

  <h2>3. Development Process</h2>
  <ul>
    <li><strong>Phase 1 — Architecture &amp; Schema Modeling:</strong> Defined entity relationships for users (embedded Indian addresses &amp; wishlist references), categories, variant-rich products (colors, sizes, dress styles, stock), per-user persistent carts, verified-purchase reviews, and GST/INR orders.</li>
    <li><strong>Phase 2 — REST API &amp; RBAC Implementation:</strong> Built modular Express controllers with centralized async error handling (<span class="code">asyncHandler.js</span>) and shared order pricing (<span class="code">pricing.js</span>). Secured admin endpoints with JWT verification and role checks, while locking registration strictly to <span class="code">customer</span>.</li>
    <li><strong>Phase 3 — Editorial UI, Scroll Motion &amp; INR Localization:</strong> Crafted the editorial home landing page, asymmetric 2x2 Dress Style Bento grid, live multi-facet <span class="code">/shop</span> filter engine, dual-image hover cards, full-screen Lightbox gallery, slide-over Bag Drawer with guest-to-DB cart merge, and Admin Control Suite.</li>
    <li><strong>Phase 4 — Automated QA, Bug Fixes &amp; Packaging:</strong> Resolved UI focus-loss bugs, unknown-category filtering edge cases, logout cart state leakage, and verified 9/9 API tests, 0-warning lint checks, and production builds.</li>
  </ul>

  <h2>4. Core Features</h2>
  <ul>
    <li><strong>32-Item Curated Fashion Catalog:</strong> Five departments (Outerwear &amp; Coats, Knitwear &amp; Tees, Trousers &amp; Denim, Footwear, Bags &amp; Accessories) filterable by department, dress style, color swatch, size, INR price range, search keyword, and sort order.</li>
    <li><strong>Interactive Image Gallery &amp; Lightbox:</strong> Hover crossfade between primary and secondary garment photography on cards plus click-to-zoom modal lightbox with keyboard arrow/Escape navigation.</li>
    <li><strong>Persistent MongoDB Cart &amp; Wishlist:</strong> Guest selections store in <span class="code">localStorage</span> and automatically merge into the shopper&#39;s MongoDB <span class="code">Cart</span> upon sign-in, displaying a live &#8377;2,999 free-shipping progress meter.</li>
    <li><strong>Promo Codes, Secure Checkout &amp; Lifecycle:</strong> Supports promo codes <span class="code">VELOUR10</span> (10% off) and <span class="code">WELCOME15</span> (15% off), validates addresses with Zod, performs atomic <span class="code">$inc</span> stock decrements, supports 4-stage order tracking, and restores stock if a placed order is cancelled.</li>
    <li><strong>Verified-Buyer Reviews &amp; Admin Suite:</strong> Checks historical orders to mark reviews as <span class="code">verifiedPurchase</span> and updates product ratings; admins manage catalog SKUs, categories, order fulfillment statuses, and store revenue analytics at <span class="code">/admin</span>.</li>
  </ul>

  <h2>5. Difficulties Faced &amp; Solutions</h2>
  <table>
    <thead>
      <tr><th style="width:30%">Challenge</th><th>Engineering Solution</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Price Filter Input Focus Loss</strong></td>
        <td><span class="code">FilterPanel</span> was originally declared inside <span class="code">ShopPage</span>, unmounting inputs on every keystroke. Extracting <span class="code">FilterPanel</span> outside <span class="code">ShopPage</span> stabilized DOM identity and input focus.</td>
      </tr>
      <tr>
        <td><strong>Client Price &amp; Tax Tampering Risk</strong></td>
        <td>Never trusted client totals. <span class="code">POST /api/orders</span> looks up live MongoDB product prices and computes discounts, delivery fees (&#8377;0 at &ge;&#8377;2,999 else &#8377;149), and 12% GST inside <span class="code">utils/pricing.js</span>.</td>
      </tr>
      <tr>
        <td><strong>Unknown Category Filter Leak</strong></td>
        <td>Querying an unrecognized <span class="code">?category=</span> slug previously skipped the filter and returned all products. Added an explicit early empty payload response plus regex escaping on keywords/colors.</td>
      </tr>
      <tr>
        <td><strong>Guest-to-User Cart &amp; Logout Sync</strong></td>
        <td>Added automatic guest-cart syncing to <span class="code">/api/cart</span> upon login and a clean <span class="code">velour:logout</span> event reset so previous user bag items never leak after sign-out.</td>
      </tr>
    </tbody>
  </table>

  <h2>6. Project Links, Verification Summary &amp; Demo Access</h2>
  <div class="callout">
    <strong>GitHub Repository:</strong> <a href="https://github.com/SuryaRao-19/velour-co-capstone" style="color:#111111;">https://github.com/SuryaRao-19/velour-co-capstone</a><br/>
    <strong>Live Deployment:</strong> <a href="https://velour-commerce.vercel.app" style="color:#111111;">https://velour-commerce.vercel.app</a><br/>
    <strong>Verified Checks:</strong> 9/9 Supertest + MongoMemoryServer API tests passed &bull; <span class="code">oxlint</span>: 0 warnings, 0 errors across 36 files &bull; Vite production build compiled cleanly.<br/>
    <strong>Demo Accounts (Password: <span class="code">demo1234</span>):</strong> Customer (<span class="code">customer@velour.co</span>) &middot; Admin (<span class="code">admin@velour.co</span>) &bull; Promo Codes: <span class="code">VELOUR10</span>, <span class="code">WELCOME15</span>
  </div>
</body>
</html>`;

const docsDir = path.resolve(__dirname, '../../docs');
const tmpHtml = path.join(docsDir, '_tmp_doc.html');
const outPdf = path.join(docsDir, 'VelourCo_Project_Documentation.pdf');

fs.writeFileSync(tmpHtml, html, 'utf8');

const browserCandidates = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];

const browser = browserCandidates.find((p) => fs.existsSync(p));
if (!browser) {
  throw new Error('No Chromium browser (Edge/Chrome) found for PDF rendering.');
}

execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--print-to-pdf=${outPdf}`,
  `file:///${tmpHtml.replace(/\\/g, '/')}`,
]);

fs.unlinkSync(tmpHtml);
console.log(`Generated PDF at ${outPdf}`);
