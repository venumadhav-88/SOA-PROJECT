const { Client } = require('pg');

const products = [
  {
    name: 'Apple iPhone 17',
    category: 'Electronics',
    price: 1199.00,
    quantity: 45,
    vendor_id: 1,
    image_url: '/images/products/iphone-17.jpg',
    description: 'Flagship smartphone featuring A19 Bionic architecture, Super Retina XDR display with ProMotion, and advanced ceramic shield durability.'
  },
  {
    name: 'Samsung Galaxy S25',
    category: 'Electronics',
    price: 1099.00,
    quantity: 50,
    vendor_id: 1,
    image_url: '/images/products/galaxy-s25.jpg',
    description: 'Next-generation flagship smartphone with Galaxy AI integration, Dynamic AMOLED 2X 120Hz display, and Snapdragon 8 Elite processing power.'
  },
  {
    name: 'Sony WH-1000XM5 Wireless Headphones',
    category: 'Electronics',
    price: 399.99,
    quantity: 35,
    vendor_id: 1,
    image_url: '/images/products/sony-wh1000xm5.png',
    description: 'Industry-leading noise canceling wireless headphones with two processors, 8 microphones, Auto NC Optimizer, and up to 30-hour battery life.'
  },
  {
    name: 'Apple MacBook Air M4',
    category: 'Electronics',
    price: 1299.00,
    quantity: 30,
    vendor_id: 1,
    image_url: '/images/products/macbook-air-m4.png',
    description: 'Incredibly thin and fast laptop powered by the M4 chip, featuring Liquid Retina display, MagSafe charging, and 18-hour battery longevity.'
  },
  {
    name: 'ASUS ROG Gaming Laptop',
    category: 'Electronics',
    price: 1899.99,
    quantity: 22,
    vendor_id: 1,
    image_url: '/images/products/asus-rog-laptop.jpg',
    description: 'High-performance ROG gaming laptop with RTX 4080 graphics, AMD Ryzen 9 processor, ROG Nebula HDR display, and intelligent liquid metal cooling.'
  },
  {
    name: 'Logitech MX Master 3S Mouse',
    category: 'Computing Accessories',
    price: 99.99,
    quantity: 65,
    vendor_id: 1,
    image_url: '/images/products/logitech-mx-master-3s.jpg',
    description: 'Premium performance wireless mouse featuring Quiet Click technology, 8K DPI any-surface tracking, and MagSpeed electromagnetic scrolling.'
  },
  {
    name: 'Keychron K2 Mechanical Keyboard',
    category: 'Computing Accessories',
    price: 89.99,
    quantity: 40,
    vendor_id: 1,
    image_url: '/images/products/keychron-k2.jpg',
    description: 'Compact 75% layout wireless mechanical keyboard with hot-swappable Gateron G Pro switches, RGB backlighting, and Mac/Windows compatibility.'
  },
  {
    name: 'Samsung T7 Portable SSD',
    category: 'Computing Accessories',
    price: 139.99,
    quantity: 55,
    vendor_id: 1,
    image_url: '/images/products/samsung-t7-ssd.jpg',
    description: 'Ultra-fast 1TB external solid state drive with PCIe NVMe technology delivering transfer speeds up to 1050 MB/s in a rugged shock-resistant aluminum casing.'
  },
  {
    name: 'Dell 27-inch 4K Monitor',
    category: 'Computing Accessories',
    price: 449.99,
    quantity: 28,
    vendor_id: 1,
    image_url: '/images/products/dell-27-4k-monitor.png',
    description: 'UltraSharp 27 4K UHD USB-C Hub Monitor featuring IPS Black technology, 98% DCI-P3 color coverage, and single-cable 90W power delivery.'
  },
  {
    name: 'Anker 737 Power Bank',
    category: 'Computing Accessories',
    price: 129.99,
    quantity: 48,
    vendor_id: 1,
    image_url: '/images/products/anker-737-powerbank.jpg',
    description: 'High-capacity 24,000mAh portable charger with 140W two-way fast charging, PowerIQ 4.0, and smart digital display for laptops, phones, and tablets.'
  },
  {
    name: 'Nike Air Max Shoes',
    category: 'Lifestyle',
    price: 159.99,
    quantity: 42,
    vendor_id: 1,
    image_url: '/images/products/nike-air-max.jpg',
    description: 'Iconic athletic sneakers featuring revolutionary visible Air cushioning, breathable engineered mesh upper, and durable waffle rubber traction.'
  },
  {
    name: 'Adidas Ultraboost Shoes',
    category: 'Lifestyle',
    price: 189.99,
    quantity: 38,
    vendor_id: 1,
    image_url: '/images/products/adidas-ultraboost.jpg',
    description: 'Premium running shoes featuring Light BOOST midsole responsiveness, Primeknit+ textile upper, and Continental Better Rubber outsole grip.'
  },
  {
    name: 'American Tourister Backpack',
    category: 'Lifestyle',
    price: 69.99,
    quantity: 60,
    vendor_id: 1,
    image_url: '/images/products/american-tourister-backpack.jpg',
    description: 'Ergonomic multi-compartment travel and commuter backpack with padded 15.6-inch laptop sleeve, water-resistant ballistic nylon, and airflow back panel.'
  },
  {
    name: 'Philips Air Fryer',
    category: 'Home and Appliances',
    price: 179.99,
    quantity: 32,
    vendor_id: 1,
    image_url: '/images/products/philips-air-fryer.jpg',
    description: 'Digital Airfryer XXL with Rapid CombiAir technology, 16-in-1 cooking functions, NutriU connected recipe integration, and dishwasher-safe components.'
  },
  {
    name: 'Dyson V8 Cordless Vacuum Cleaner',
    category: 'Home and Appliances',
    price: 419.99,
    quantity: 25,
    vendor_id: 1,
    image_url: '/images/products/dyson-v8-vacuum.jpg',
    description: 'Powerful and versatile cordless stick vacuum with de-tangling Motorbar cleaner head, whole-machine advanced filtration, and up to 40 minutes of fade-free run time.'
  }
];

async function populate() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'kannalu',
    database: 'marketgrid_product'
  });

  await client.connect();
  console.log('[POPULATE] Connected to marketgrid_product database.');

  // Clear previous dummy rows
  await client.query('DELETE FROM products;');
  await client.query('ALTER SEQUENCE products_id_seq RESTART WITH 1;');
  console.log('[POPULATE] Reset products table and sequence.');

  const now = new Date();
  for (const p of products) {
    const res = await client.query(
      `INSERT INTO products (name, category, price, quantity, vendor_id, image_url, description, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, name, category, price, image_url`,
      [p.name, p.category, p.price, p.quantity, p.vendor_id, p.image_url, p.description, now]
    );
    console.log(`[INSERTED] #${res.rows[0].id}: ${res.rows[0].name} (${res.rows[0].category}) - $${res.rows[0].price} - ${res.rows[0].image_url}`);
  }

  const countRes = await client.query('SELECT COUNT(*) FROM products;');
  console.log(`[SUCCESS] Total catalog items now in database: ${countRes.rows[0].count}`);

  await client.end();
}

populate().catch(err => {
  console.error('[ERROR]', err);
  process.exit(1);
});
