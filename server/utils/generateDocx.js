const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } = require('docx');

const heading = (text) =>
  new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 220, after: 100 } });

const body = (text) => new Paragraph({ text, spacing: { after: 150 } });

const bullet = (title, detail) =>
  new Paragraph({
    children: [new TextRun({ text: `• ${title}: `, bold: true }), new TextRun(detail)],
    spacing: { after: 90 },
  });

const createDocx = async () => {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: 'CAPSTONE PROJECT DOCUMENTATION', heading: HeadingLevel.TITLE, spacing: { after: 150 } }),
          new Paragraph({ text: 'VELOUR.CO — Editorial Fashion & Apparel E-Commerce Platform', heading: HeadingLevel.HEADING_1, spacing: { after: 220 } }),
          body('Domain: Project 03 — E-Commerce Platform | Stack: MongoDB Atlas, Express.js, React 19, Node.js (MERN)'),
          bullet('GitHub Repository Link', 'https://github.com/SuryaRao-19/velour-co-capstone'),
          bullet('Live Deployment Link', 'https://velour-commerce.vercel.app'),

          heading('1. Project Idea & Story'),
          body(
            'VELOUR.CO was built to deliver the editorial polish of modern luxury fashion houses alongside true full-stack MERN engineering. Shoppers filter across 24 garments by department, dress style (Casual, Formal, Streetwear, Athletic), color swatches, sizes, and price; inspect multi-angle studio photography with a click-to-zoom lightbox; save items to a persistent MongoDB cart and wishlist; apply promo codes at checkout; track orders; and post verified-buyer reviews.'
          ),

          heading('2. Technology Stack'),
          bullet('Frontend', 'React 19, Vite 6, Tailwind CSS v4, Syne + Plus Jakarta Sans, Framer Motion ScrollReveal, Lenis smooth scrolling, Zod, and Sonner.'),
          bullet('Backend', 'Node.js, Express.js REST API, JWT Bearer authentication, Bcrypt password hashing, and Zod validation.'),
          bullet('Database', 'MongoDB + Mongoose ODM across 6 collections: User, Category, Product, Cart, Review, Order.'),
          bullet('Testing & Deployment', '9 automated integration tests using Supertest and MongoMemoryServer (100% pass rate), plus Vercel serverless config (vercel.json + api/index.js).'),

          heading('3. Development Process'),
          bullet('Phase 1 — Domain & Schema Design', 'Designed normalized Mongoose schemas (User, Category, Product, Cart, Review, Order) with indexing on slugs, unique cart ownership, and one-review-per-buyer constraints.'),
          bullet('Phase 2 — REST API & RBAC', 'Built modular Express controllers wrapped in asyncHandler with JWT Bearer protection, role-based admin middleware, and atomic MongoDB stock updates.'),
          bullet('Phase 3 — Editorial UI & INR Localization', 'Engineered the monochrome + stone React storefront with ScrollReveal animations, interactive image lightbox, Indian INR formatting (en-IN), 12% GST math, and 6-digit PIN checkout validation.'),
          bullet('Phase 4 — Verification & Packaging', 'Verified 9/9 API integration tests, 0-error oxlint static analysis, Vite production bundle, and Vercel serverless entry point.'),

          heading('4. Key Features & Architecture'),
          bullet('Filterable Fashion Catalogue', 'Sidebar filter engine supporting category, dressStyle, color swatch, size, INR (₹) price range, keyword search, sorting, and pagination across 32 curated garments.'),
          bullet('Slide-Over Cart Drawer & DB Sync', 'Logged-in shopper carts persist in MongoDB Cart collection with live complimentary-shipping meter (free above ₹2,999), 12% GST summary, and promo codes (VELOUR10, WELCOME15).'),
          bullet('Verified Reviews & Order Lifecycle', 'Server-recomputed order totals in INR via pricing.js helper, UPI/Card/COD checkout modes, atomic stock decrement, verified-buyer review badges, and customer order cancellation with stock restoration.'),

          heading('5. Difficulties Faced & Solutions'),
          bullet('Multi-Facet Apparel Filtering', 'Built flexible Mongoose query composition for dressStyle, colors.name, sizes, price bounds, and keyword regex with safe unknown-category short-circuiting.'),
          bullet('Preventing Client Price Tampering', 'Server-side checkout recalculates line totals, promo discounts, Indian delivery fee (free >= ₹2,999, else ₹149), and 12% GST directly from MongoDB Product records.'),

          heading('6. Demo Credentials (Password: demo1234)'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Role', bold: true })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Email', bold: true })] })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Customer')] }),
                  new TableCell({ children: [new Paragraph('customer@velour.co')] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Admin')] }),
                  new TableCell({ children: [new Paragraph('admin@velour.co')] }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  const outPath = path.resolve(__dirname, '../../docs/VelourCo_Project_Documentation.docx');
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buf);
  console.log(`Generated DOCX at ${outPath}`);
};

createDocx().catch((e) => {
  console.error(e);
  process.exit(1);
});
