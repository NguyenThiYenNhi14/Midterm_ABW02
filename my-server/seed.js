const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect('mongodb://localhost:27017/data_store')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => { console.error('❌ MongoDB error:', err); process.exit(1); });

// ==================== SCHEMAS ====================
const CategorySchema = new mongoose.Schema({ name: String, description: String });
const Category = mongoose.model('Category', CategorySchema);

const ProductSchema = new mongoose.Schema({
  fashion_subject: String, fashion_image: String,
  style: String, price: Number, stock: Number,
  createdAt: { type: Date, default: Date.now }
}, { strict: false });
const Product = mongoose.model('Product', ProductSchema);

const CustomerSchema = new mongoose.Schema({
  name: String, email: String, password: String,
  phone: String, address: String,
  role: { type: String, default: 'customer' }
});
const Customer = mongoose.model('Customer', CustomerSchema);

const EmployeeSchema = new mongoose.Schema({
  name: String, email: String, password: String,
  phone: String, role: { type: String, default: 'employee' }
});
const Employee = mongoose.model('Employee', EmployeeSchema);

const OrderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  totalAmount: Number,
  status: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});
const Order = mongoose.model('Order', OrderSchema);

const OrderDetailSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  quantity: Number, price: Number
});
const OrderDetail = mongoose.model('OrderDetail', OrderDetailSchema);

// ==================== SEED FUNCTION ====================
async function seed() {
  try {
    // ── 1. CATEGORIES ──────────────────────────────────────────
    await Category.deleteMany({});
    const categories = await Category.insertMany([
      { name: 'STREET STYLE',    description: 'Urban street fashion from around the world' },
      { name: 'TRENDS',          description: 'Latest fashion trends and seasonal reports' },
      { name: 'CELEBRITY STYLE', description: 'Red carpet and off-duty celebrity looks' },
      { name: 'EDITORIAL',       description: 'High-fashion editorial spreads' },
      { name: 'VINTAGE',         description: 'Retro and vintage-inspired fashion' },
    ]);
    console.log(`✅ Categories seeded: ${categories.length}`);

    // ── 2. EMPLOYEE (để đăng nhập xem revenue / VIP) ──────────
    await Employee.deleteMany({});
    const empPass = await bcrypt.hash('admin123', 10);
    const employees = await Employee.insertMany([
      { name: 'Admin Alice',  email: 'alice@store.com',  password: empPass, phone: '0901111111' },
      { name: 'Manager Bob',  email: 'bob@store.com',    password: empPass, phone: '0902222222' },
    ]);
    console.log(`✅ Employees seeded: ${employees.length}`);
    console.log('   Login: alice@store.com / admin123');

    // ── 3. CUSTOMERS ───────────────────────────────────────────
    await Customer.deleteMany({});
    const custPass = await bcrypt.hash('pass123', 10);
    const customers = await Customer.insertMany([
      { name: 'Nguyen Linh',   email: 'linh@gmail.com',   password: custPass, phone: '0911000001', address: '12 Le Loi, HCMC' },
      { name: 'Tran Minh',     email: 'minh@gmail.com',   password: custPass, phone: '0911000002', address: '45 Nguyen Hue, HCMC' },
      { name: 'Le Bao Chau',   email: 'chau@gmail.com',   password: custPass, phone: '0911000003', address: '88 Dong Khoi, HCMC' },
      { name: 'Pham Khanh',    email: 'khanh@gmail.com',  password: custPass, phone: '0911000004', address: '3 Hai Ba Trung, HN' },
      { name: 'Hoang My',      email: 'my@gmail.com',     password: custPass, phone: '0911000005', address: '77 Tran Phu, Da Nang' },
      { name: 'Vo Thanh Tam',  email: 'tam@gmail.com',    password: custPass, phone: '0911000006', address: '21 Ba Thang Hai, HCMC' },
      { name: 'Dang Quynh',    email: 'quynh@gmail.com',  password: custPass, phone: '0911000007', address: '9 Ly Tu Trong, HCMC' },
    ]);
    console.log(`✅ Customers seeded: ${customers.length}`);

    // ── 4. Lấy products hiện có trong DB ──────────────────────
    const products = await Product.find();
    if (products.length === 0) {
      console.warn('⚠️  No products found — import data_product.json first!');
    }
    const randProduct = () => products[Math.floor(Math.random() * products.length)];

    // ── 5. ORDERS + ORDER DETAILS ──────────────────────────────
    await Order.deleteMany({});
    await OrderDetail.deleteMany({});

    // Helper tạo ngày trong năm 2025
    const date = (y, m, d) => new Date(y, m - 1, d);

    const orderDefs = [
      // --- Linh: VIP (nhiều đơn, tổng cao) ---
      { customer: customers[0], amount: 430, date: date(2025, 1, 15), status: 'paid',    items: [{ qty: 5, price: 86 }] },
      { customer: customers[0], amount: 290, date: date(2025, 3, 20), status: 'paid',    items: [{ qty: 2, price: 87 }, { qty: 1, price: 116 }] },
      { customer: customers[0], amount: 580, date: date(2025, 6, 10), status: 'paid',    items: [{ qty: 4, price: 145 }] },
      { customer: customers[0], amount: 370, date: date(2025, 9,  5), status: 'paid',    items: [{ qty: 3, price: 123 }] },
      { customer: customers[0], amount: 210, date: date(2025,11, 22), status: 'paid',    items: [{ qty: 2, price: 105 }] },

      // --- Minh ---
      { customer: customers[1], amount: 195, date: date(2025, 2,  3), status: 'paid',    items: [{ qty: 3, price: 65 }] },
      { customer: customers[1], amount: 320, date: date(2025, 5, 18), status: 'paid',    items: [{ qty: 4, price: 80 }] },
      { customer: customers[1], amount: 160, date: date(2025, 8, 30), status: 'paid',    items: [{ qty: 2, price: 80 }] },

      // --- Chau ---
      { customer: customers[2], amount: 550, date: date(2025, 1, 28), status: 'paid',    items: [{ qty: 5, price: 110 }] },
      { customer: customers[2], amount: 480, date: date(2025, 4, 12), status: 'paid',    items: [{ qty: 4, price: 120 }] },
      { customer: customers[2], amount: 300, date: date(2025, 7, 19), status: 'paid',    items: [{ qty: 3, price: 100 }] },

      // --- Khanh ---
      { customer: customers[3], amount: 230, date: date(2025, 3,  8), status: 'paid',    items: [{ qty: 2, price: 115 }] },
      { customer: customers[3], amount: 175, date: date(2025, 6, 25), status: 'paid',    items: [{ qty: 5, price: 35 }] },

      // --- My ---
      { customer: customers[4], amount: 410, date: date(2025, 2, 14), status: 'paid',    items: [{ qty: 2, price: 205 }] },
      { customer: customers[4], amount: 260, date: date(2025, 5,  1), status: 'paid',    items: [{ qty: 4, price: 65 }] },
      { customer: customers[4], amount: 390, date: date(2025, 9, 17), status: 'paid',    items: [{ qty: 3, price: 130 }] },

      // --- Tam ---
      { customer: customers[5], amount: 145, date: date(2025, 4, 22), status: 'paid',    items: [{ qty: 1, price: 145 }] },
      { customer: customers[5], amount: 280, date: date(2025, 8, 11), status: 'paid',    items: [{ qty: 4, price: 70 }] },

      // --- Quynh ---
      { customer: customers[6], amount: 90,  date: date(2025, 7,  3), status: 'paid',    items: [{ qty: 2, price: 45 }] },
      { customer: customers[6], amount: 130, date: date(2025,10, 29), status: 'paid',    items: [{ qty: 2, price: 65 }] },

      // --- Pending / cancelled (không tính revenue) ---
      { customer: customers[1], amount: 200, date: date(2025,12,  5), status: 'pending', items: [{ qty: 2, price: 100 }] },
      { customer: customers[3], amount: 150, date: date(2025,11, 15), status: 'cancelled',items: [{ qty: 3, price: 50 }] },
    ];

    let totalOrders = 0, totalDetails = 0;

    for (const def of orderDefs) {
      const order = await Order.create({
        customerId: def.customer._id,
        totalAmount: def.amount,
        status: def.status,
        createdAt: def.date,
      });
      totalOrders++;

      for (const it of def.items) {
        const prod = products.length > 0 ? randProduct() : null;
        await OrderDetail.create({
          orderId:   order._id,
          productId: prod ? prod._id : undefined,
          quantity:  it.qty,
          price:     it.price,
        });
        totalDetails++;
      }
    }

    console.log(`✅ Orders seeded: ${totalOrders}`);
    console.log(`✅ OrderDetails seeded: ${totalDetails}`);

    // ── 6. SUMMARY ─────────────────────────────────────────────
    console.log('\n========== SEED COMPLETE ==========');
    console.log('Employee login để xem revenue & VIP:');
    console.log('  POST /api/auth/login');
    console.log('  { "email": "alice@store.com", "password": "admin123" }');
    console.log('');
    console.log('Revenue:      GET /api/revenue?year=2025  (Bearer token)');
    console.log('VIP top 5:    GET /api/vip-customers?top=5 (Bearer token)');
    console.log('====================================\n');

  } catch (err) {
    console.error('❌ Seed error:', err);
  } finally {
    mongoose.disconnect();
  }
}

seed();