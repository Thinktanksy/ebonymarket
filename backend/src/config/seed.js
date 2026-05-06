require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');

const categories = [
  { name: 'Phones', slug: 'phones', icon: '📱', order: 1 },
  { name: 'Electronics', slug: 'electronics', icon: '📺', order: 2 },
  { name: 'Computing', slug: 'computing', icon: '💻', order: 3 },
  { name: 'Fashion', slug: 'fashion', icon: '👗', order: 4 },
  { name: 'Home & Office', slug: 'home-office', icon: '🏠', order: 5 },
  { name: 'Groceries', slug: 'groceries', icon: '🛒', order: 6 },
  { name: 'Sports', slug: 'sports', icon: '⚽', order: 7 },
  { name: 'Beauty', slug: 'beauty', icon: '💄', order: 8 },
  { name: 'Baby', slug: 'baby', icon: '👶', order: 9 },
  { name: 'Automobile', slug: 'automobile', icon: '🚗', order: 10 },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Category.deleteMany({}),
      Order.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Seed categories
    const createdCats = await Category.insertMany(categories);
    const catMap = {};
    createdCats.forEach(c => { catMap[c.slug] = c._id; });
    console.log(`📂 Seeded ${createdCats.length} categories`);

    // Seed admin + demo user
    const admin = await User.create({
      name: 'EbonyMarket Admin',
      email: 'admin@ebonymarket.co.ke',
      password: 'Admin@1234',
      phone: '0700000001',
      role: 'admin',
      isVerified: true,
    });

    const demoUser = await User.create({
      name: 'Jane Wanjiku',
      email: 'jane@example.com',
      password: 'Password123',
      phone: '0712345678',
      isVerified: true,
    });
    console.log('👤 Seeded 2 users');

    // Seed products
    const products = [
      // Phones
      { name: 'Samsung Galaxy A55 5G 128GB', slug: 'samsung-galaxy-a55-5g-128gb', brand: 'Samsung', category: catMap['phones'], price: 52999, originalPrice: 69999, discount: 24, stock: 45, rating: 4.5, numReviews: 234, isExpress: true, isFeatured: true, isFlashSale: true, seller: 'Samsung Official Store', description: 'The Samsung Galaxy A55 5G delivers a premium experience with a 6.6-inch Super AMOLED display, 50MP main camera, and 5000mAh battery. Perfect for the modern Kenyan professional.', images: ['https://via.placeholder.com/400x400?text=Samsung+A55'], specifications: new Map([['RAM', '8GB'], ['Storage', '128GB'], ['Display', '6.6" AMOLED'], ['Battery', '5000mAh'], ['OS', 'Android 14']]) },
      { name: 'Tecno Camon 30 Pro 256GB', slug: 'tecno-camon-30-pro-256gb', brand: 'Tecno', category: catMap['phones'], price: 28500, originalPrice: 35000, discount: 19, stock: 60, rating: 4.3, numReviews: 189, isExpress: false, isFeatured: true, isFlashSale: true, description: 'Tecno Camon 30 Pro with 108MP camera and 5000mAh battery, perfect for photography enthusiasts.', images: ['https://via.placeholder.com/400x400?text=Tecno+Camon+30'], specifications: new Map([['RAM', '8GB'], ['Storage', '256GB'], ['Camera', '108MP']]) },
      { name: 'Infinix Note 40 Pro 512GB', slug: 'infinix-note-40-pro-512gb', brand: 'Infinix', category: catMap['phones'], price: 35999, originalPrice: 45000, discount: 20, stock: 33, rating: 4.2, numReviews: 97, isExpress: true, isFeatured: false, isFlashSale: true, description: 'Infinix Note 40 Pro with massive 512GB storage and 45W fast charging.', images: ['https://via.placeholder.com/400x400?text=Infinix+Note+40'], specifications: new Map([['RAM', '12GB'], ['Storage', '512GB'], ['Charging', '45W']]) },
      { name: 'iPhone 15 128GB Midnight', slug: 'iphone-15-128gb-midnight', brand: 'Apple', category: catMap['phones'], price: 135000, originalPrice: 155000, discount: 13, stock: 20, rating: 4.8, numReviews: 512, isExpress: true, isFeatured: true, isFlashSale: false, seller: 'Apple Authorized Reseller', description: 'The iPhone 15 features the Dynamic Island, 48MP camera system, and USB-C connectivity.', images: ['https://via.placeholder.com/400x400?text=iPhone+15'], specifications: new Map([['Chip', 'A16 Bionic'], ['Storage', '128GB'], ['Camera', '48MP Main']]) },
      { name: 'Xiaomi Redmi Note 13 128GB', slug: 'xiaomi-redmi-note-13-128gb', brand: 'Xiaomi', category: catMap['phones'], price: 24999, originalPrice: 32000, discount: 22, stock: 75, rating: 4.2, numReviews: 167, isExpress: false, isFeatured: true, isFlashSale: true, description: 'Redmi Note 13 with 200MP camera and 5000mAh battery at an unbeatable price.', images: ['https://via.placeholder.com/400x400?text=Redmi+Note+13'], specifications: new Map([['RAM', '8GB'], ['Storage', '128GB'], ['Camera', '200MP']]) },
      // Computing
      { name: 'HP Laptop 15.6" Core i5 8GB 512GB SSD', slug: 'hp-laptop-15-core-i5-8gb-512gb', brand: 'HP', category: catMap['computing'], price: 68999, originalPrice: 89000, discount: 22, stock: 25, rating: 4.4, numReviews: 156, isExpress: true, isFeatured: true, isFlashSale: true, description: 'HP Laptop with Intel Core i5 processor, 8GB RAM and 512GB SSD for blazing performance.', images: ['https://via.placeholder.com/400x400?text=HP+Laptop'], specifications: new Map([['Processor', 'Intel Core i5-1235U'], ['RAM', '8GB DDR4'], ['Storage', '512GB SSD'], ['Display', '15.6" FHD']]) },
      { name: 'Lenovo IdeaPad 3 AMD Ryzen 5', slug: 'lenovo-ideapad-3-ryzen-5', brand: 'Lenovo', category: catMap['computing'], price: 55000, originalPrice: 72000, discount: 24, stock: 18, rating: 4.3, numReviews: 88, isExpress: false, isFeatured: true, isFlashSale: false, description: 'Lenovo IdeaPad 3 powered by AMD Ryzen 5 for smooth multitasking and gaming.', images: ['https://via.placeholder.com/400x400?text=Lenovo+IdeaPad'], specifications: new Map([['Processor', 'AMD Ryzen 5 5500U'], ['RAM', '8GB'], ['Storage', '256GB SSD']]) },
      { name: 'Dell Inspiron 15 Core i7 16GB', slug: 'dell-inspiron-15-core-i7-16gb', brand: 'Dell', category: catMap['computing'], price: 95000, originalPrice: 120000, discount: 21, stock: 12, rating: 4.6, numReviews: 74, isExpress: true, isFeatured: false, isFlashSale: true, description: 'Dell Inspiron 15 with Core i7, 16GB RAM and 1TB SSD — power for professionals.', images: ['https://via.placeholder.com/400x400?text=Dell+Inspiron'], specifications: new Map([['Processor', 'Intel Core i7-1255U'], ['RAM', '16GB'], ['Storage', '1TB SSD']]) },
      { name: 'Huawei MatePad 11.5" 128GB WiFi', slug: 'huawei-matepad-11-128gb', brand: 'Huawei', category: catMap['computing'], price: 42000, originalPrice: 58000, discount: 28, stock: 30, rating: 4.4, numReviews: 143, isExpress: true, isFeatured: true, isFlashSale: false, description: 'Huawei MatePad 11.5" with stunning 2K display and HarmonyOS.', images: ['https://via.placeholder.com/400x400?text=Huawei+MatePad'], specifications: new Map([['Display', '11.5" 2K'], ['Storage', '128GB'], ['Battery', '7250mAh']]) },
      // Electronics
      { name: 'LG 55" 4K Smart TV UHD', slug: 'lg-55-4k-smart-tv', brand: 'LG', category: catMap['electronics'], price: 79999, originalPrice: 110000, discount: 27, stock: 15, rating: 4.5, numReviews: 203, isExpress: false, isFeatured: true, isFlashSale: false, description: 'LG 55" 4K UHD Smart TV with WebOS, Dolby Vision, and built-in Google Assistant.', images: ['https://via.placeholder.com/400x400?text=LG+55+TV'], specifications: new Map([['Resolution', '4K UHD'], ['Size', '55"'], ['OS', 'WebOS']]) },
      { name: 'Samsung 43" Crystal UHD Smart TV', slug: 'samsung-43-crystal-uhd', brand: 'Samsung', category: catMap['electronics'], price: 58000, originalPrice: 75000, discount: 23, stock: 22, rating: 4.4, numReviews: 165, isExpress: true, isFeatured: true, isFlashSale: true, description: 'Samsung 43" Crystal 4K Smart TV with PurColor and Tizen OS.', images: ['https://via.placeholder.com/400x400?text=Samsung+43+TV'], specifications: new Map([['Resolution', '4K UHD'], ['Size', '43"'], ['OS', 'Tizen']]) },
      { name: 'Sony WH-1000XM5 Headphones', slug: 'sony-wh1000xm5', brand: 'Sony', category: catMap['electronics'], price: 38500, originalPrice: 52000, discount: 26, stock: 40, rating: 4.7, numReviews: 341, isExpress: true, isFeatured: false, isFlashSale: true, description: 'Sony WH-1000XM5 — the gold standard in noise-cancelling wireless headphones.', images: ['https://via.placeholder.com/400x400?text=Sony+XM5'], specifications: new Map([['Battery', '30hrs'], ['ANC', 'Industry-leading'], ['Connection', 'Bluetooth 5.2']]) },
      { name: 'JBL Flip 6 Bluetooth Speaker', slug: 'jbl-flip-6', brand: 'JBL', category: catMap['electronics'], price: 12000, originalPrice: 17000, discount: 29, stock: 55, rating: 4.6, numReviews: 423, isExpress: true, isFeatured: true, isFlashSale: false, description: 'JBL Flip 6 portable speaker with powerful sound, IP67 waterproof and 12hr battery.', images: ['https://via.placeholder.com/400x400?text=JBL+Flip+6'], specifications: new Map([['Battery', '12hrs'], ['Waterproof', 'IP67'], ['Power', '30W']]) },
      { name: 'Smartwatch Fitness Tracker IP68', slug: 'smartwatch-fitness-ip68', brand: 'Generic', category: catMap['electronics'], price: 3500, originalPrice: 6000, discount: 42, stock: 100, rating: 3.9, numReviews: 654, isExpress: true, isFeatured: true, isFlashSale: true, description: 'Feature-packed smartwatch with heart rate monitor, SpO2, and 7-day battery.', images: ['https://via.placeholder.com/400x400?text=Smartwatch'], specifications: new Map([['Battery', '7 days'], ['Waterproof', 'IP68'], ['Display', '1.4" TFT']]) },
      { name: 'Anker 20000mAh Power Bank', slug: 'anker-20000mah-powerbank', brand: 'Anker', category: catMap['electronics'], price: 4200, originalPrice: 6500, discount: 35, stock: 80, rating: 4.5, numReviews: 782, isExpress: true, isFeatured: false, isFlashSale: true, description: 'Anker 737 Power Bank with 20000mAh, 65W fast charging, charges laptop + phone simultaneously.', images: ['https://via.placeholder.com/400x400?text=Anker+Powerbank'], specifications: new Map([['Capacity', '20000mAh'], ['Output', '65W'], ['Ports', '3 (2x USB-C, 1x USB-A)']]) },
      // Fashion
      { name: "Men's Slim Fit Polo Shirt 3-Pack", slug: 'mens-slim-polo-3pack', brand: 'Generic', category: catMap['fashion'], price: 1899, originalPrice: 2999, discount: 37, stock: 200, rating: 4.1, numReviews: 892, isExpress: false, isFeatured: true, isFlashSale: false, description: 'Pack of 3 premium slim-fit polo shirts in assorted colours, perfect for office or casual wear.', images: ['https://via.placeholder.com/400x400?text=Polo+Shirts'] },
      { name: 'Nike Air Max 270 Running Shoes', slug: 'nike-air-max-270', brand: 'Nike', category: catMap['fashion'], price: 12500, originalPrice: 18000, discount: 31, stock: 35, rating: 4.6, numReviews: 445, isExpress: true, isFeatured: true, isFlashSale: true, description: 'Nike Air Max 270 with the biggest Air unit yet for all-day comfort.', images: ['https://via.placeholder.com/400x400?text=Nike+Air+Max'], specifications: new Map([['Material', 'Engineered mesh'], ['Sole', 'Air Max 270 unit']]) },
      { name: "Women's Floral Maxi Dress", slug: 'womens-floral-maxi-dress', brand: 'Generic', category: catMap['fashion'], price: 2200, originalPrice: 3500, discount: 37, stock: 90, rating: 4.0, numReviews: 187, isExpress: false, isFeatured: true, isFlashSale: false, description: 'Elegant floral maxi dress made from breathable cotton, ideal for Kenyan weather.', images: ['https://via.placeholder.com/400x400?text=Maxi+Dress'] },
      // Home
      { name: 'Nespresso Vertuo Coffee Machine', slug: 'nespresso-vertuo', brand: 'Nespresso', category: catMap['home-office'], price: 22000, originalPrice: 30000, discount: 27, stock: 20, rating: 4.6, numReviews: 127, isExpress: true, isFeatured: true, isFlashSale: false, description: 'Nespresso Vertuo — barista-quality coffee at the touch of a button.', images: ['https://via.placeholder.com/400x400?text=Nespresso'], specifications: new Map([['Capacity', '1.1L'], ['Pressure', '19 bar'], ['Warm-up', '25 sec']]) },
      { name: 'Blueflame 3-Burner Gas Cooker', slug: 'blueflame-3-burner', brand: 'Blueflame', category: catMap['home-office'], price: 18500, originalPrice: 24000, discount: 23, stock: 28, rating: 4.4, numReviews: 98, isExpress: false, isFeatured: true, isFlashSale: true, description: 'Blueflame 3-burner gas cooker with auto-ignition and tempered glass top.', images: ['https://via.placeholder.com/400x400?text=Gas+Cooker'] },
      { name: 'Ramtons 2-Door Fridge 138L', slug: 'ramtons-fridge-138l', brand: 'Ramtons', category: catMap['home-office'], price: 32000, originalPrice: 42000, discount: 24, stock: 10, rating: 4.3, numReviews: 67, isExpress: false, isFeatured: false, isFlashSale: false, description: 'Ramtons 138L double-door refrigerator with energy-saving technology.', images: ['https://via.placeholder.com/400x400?text=Fridge'] },
      // Beauty
      { name: 'Vaseline Total Moisture Body Lotion 600ml', slug: 'vaseline-body-lotion-600ml', brand: 'Vaseline', category: catMap['beauty'], price: 650, originalPrice: 900, discount: 28, stock: 300, rating: 4.4, numReviews: 512, isExpress: false, isFeatured: false, isFlashSale: false, description: 'Vaseline Total Moisture with micro-droplets of Vaseline jelly for lasting hydration.', images: ['https://via.placeholder.com/400x400?text=Vaseline'] },
      { name: "L'Oreal Elvive Shampoo 400ml", slug: 'loreal-elvive-shampoo', brand: "L'Oreal", category: catMap['beauty'], price: 750, originalPrice: 1000, discount: 25, stock: 150, rating: 4.3, numReviews: 287, isExpress: false, isFeatured: false, isFlashSale: false, description: "L'Oreal Elvive extraordinary oil shampoo for nourished, shiny hair.", images: ['https://via.placeholder.com/400x400?text=Loreal+Shampoo'] },
      // Baby
      { name: 'Pampers Baby Dry Size 4 — 50 Pcs', slug: 'pampers-baby-dry-size4', brand: 'Pampers', category: catMap['baby'], price: 1650, originalPrice: 2200, discount: 25, stock: 500, rating: 4.7, numReviews: 1240, isExpress: true, isFeatured: false, isFlashSale: false, description: 'Pampers Baby Dry with 12-hour protection and cottony softness.', images: ['https://via.placeholder.com/400x400?text=Pampers'] },
      // Groceries
      { name: 'OMO Auto Washing Powder 3.5kg', slug: 'omo-washing-powder-35kg', brand: 'OMO', category: catMap['groceries'], price: 850, originalPrice: 1100, discount: 23, stock: 400, rating: 4.5, numReviews: 345, isExpress: false, isFeatured: false, isFlashSale: false, description: 'OMO Auto washing powder removes tough stains in cold water.', images: ['https://via.placeholder.com/400x400?text=OMO+Powder'] },
      { name: 'Lato Whole Milk 1L — Pack of 12', slug: 'lato-milk-1l-12pack', brand: 'Lato', category: catMap['groceries'], price: 2040, originalPrice: 2400, discount: 15, stock: 100, rating: 4.6, numReviews: 879, isExpress: true, isFeatured: false, isFlashSale: false, description: 'Lato fresh whole milk, sourced from Kenyan farms and UHT processed.', images: ['https://via.placeholder.com/400x400?text=Lato+Milk'] },
      // Sports
      { name: 'Wilson Tennis Racket Pro Staff', slug: 'wilson-tennis-pro-staff', brand: 'Wilson', category: catMap['sports'], price: 8500, originalPrice: 12000, discount: 29, stock: 20, rating: 4.5, numReviews: 89, isExpress: false, isFeatured: false, isFlashSale: false, description: 'Wilson Pro Staff tennis racket used by professionals worldwide.', images: ['https://via.placeholder.com/400x400?text=Wilson+Racket'] },
      { name: 'Bosch Cordless Drill Set 18V', slug: 'bosch-cordless-drill-18v', brand: 'Bosch', category: catMap['home-office'], price: 15500, originalPrice: 22000, discount: 30, stock: 22, rating: 4.7, numReviews: 112, isExpress: true, isFeatured: false, isFlashSale: true, description: 'Bosch 18V cordless drill with 2 batteries, charger and 25-piece bit set.', images: ['https://via.placeholder.com/400x400?text=Bosch+Drill'] },
    ];

    const createdProducts = await Product.insertMany(products);
    console.log(`📦 Seeded ${createdProducts.length} products`);

    console.log('\n✅ Database seeded successfully!');
    console.log('─────────────────────────────');
    console.log('Admin Email:    admin@ebonymarket.co.ke');
    console.log('Admin Password: Admin@1234');
    console.log('Demo Email:     jane@example.com');
    console.log('Demo Password:  Password123');
    console.log('─────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();
