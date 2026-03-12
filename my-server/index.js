const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = 'data_store_secret';

// ==================== KET NOI MONGODB ====================
mongoose.connect('mongodb://localhost:27017/data_store')
  .then(async () => {
    console.log('MongoDB connected');

    // ✅ FIX 1: Tạo indexes để tăng tốc aggregate query
    await Order.collection.createIndex({ status: 1 });
    await Order.collection.createIndex({ status: 1, createdAt: 1 });
    await Order.collection.createIndex({ status: 1, customerId: 1 });
    console.log('Indexes created');
  })
  .catch(err => console.log('MongoDB error:', err));

// ==================== MODELS ====================

// Category
const CategorySchema = new mongoose.Schema({
  name: String,
  description: String
});
const Category = mongoose.model('Category', CategorySchema);

// ✅ Product - schema khớp với data thực tế trong MongoDB
const ProductSchema = new mongoose.Schema({
  fashion_subject: String,   // tên sản phẩm
  fashion_image: String,     // hình ảnh
  style: String,             // category
  price: Number,
  stock: Number,
  createdAt: { type: Date, default: Date.now }
}, { strict: false });       // strict: false để không bỏ qua field lạ
const Product = mongoose.model('Product', ProductSchema);

// Employee
const EmployeeSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  phone: String,
  role: { type: String, default: 'employee' }
});
const Employee = mongoose.model('Employee', EmployeeSchema);

// Customer
const CustomerSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  phone: String,
  address: String,
  role: { type: String, default: 'customer' }
});
const Customer = mongoose.model('Customer', CustomerSchema);

// Order
const OrderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  totalAmount: Number,
  status: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});
const Order = mongoose.model('Order', OrderSchema);

// OrderDetail
const OrderDetailSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  quantity: Number,
  price: Number
});
const OrderDetail = mongoose.model('OrderDetail', OrderDetailSchema);

// ==================== MIDDLEWARE ====================
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ✅ FIX 2: Gộp verifyEmployee thành 1 hàm, không gọi lồng verifyToken nữa
const verifyEmployee = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    if (decoded.role !== 'employee')
      return res.status(403).json({ message: 'Employee only' });
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ==================== AUTH ROUTES ====================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const customer = new Customer({ name, email, password: hashed, phone, address });
    await customer.save();
    res.json({ message: 'Registered successfully', customer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    let user = await Customer.findOne({ email });
    let role = 'customer';
    if (!user) {
      user = await Employee.findOne({ email });
      role = 'employee';
    }
    if (!user) return res.status(404).json({ message: 'User not found' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Wrong password' });
    const token = jwt.sign({ id: user._id, name: user.name, role }, SECRET_KEY, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== CATEGORY ROUTES ====================
app.get('/api/categories', async (req, res) => {
  const data = await Category.find();
  res.json(data);
});
app.post('/api/categories', async (req, res) => {
  const item = new Category(req.body);
  await item.save();
  res.json(item);
});
app.put('/api/categories/:id', async (req, res) => {
  const item = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});
app.delete('/api/categories/:id', async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// ==================== PRODUCT ROUTES ====================
app.get('/api/products', async (req, res) => {
  try {
    const { minPrice, maxPrice } = req.query;
    let filter = {};
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    const data = await Product.find(filter);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/products/:id', async (req, res) => {
  const item = await Product.findById(req.params.id);
  res.json(item);
});
app.post('/api/products', async (req, res) => {
  const item = new Product(req.body);
  await item.save();
  res.json(item);
});
app.put('/api/products/:id', async (req, res) => {
  const item = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});
app.delete('/api/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// ==================== CUSTOMER ROUTES ====================
app.get('/api/customers', async (req, res) => {
  const data = await Customer.find();
  res.json(data);
});
app.post('/api/customers', async (req, res) => {
  const item = new Customer(req.body);
  await item.save();
  res.json(item);
});
app.put('/api/customers/:id', async (req, res) => {
  const item = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});
app.delete('/api/customers/:id', async (req, res) => {
  await Customer.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// ==================== EMPLOYEE ROUTES ====================
app.get('/api/employees', async (req, res) => {
  const data = await Employee.find();
  res.json(data);
});
app.post('/api/employees', async (req, res) => {
  const hashed = await bcrypt.hash(req.body.password, 10);
  const item = new Employee({ ...req.body, password: hashed });
  await item.save();
  res.json(item);
});
app.put('/api/employees/:id', async (req, res) => {
  const item = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});
app.delete('/api/employees/:id', async (req, res) => {
  await Employee.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// ==================== ORDER ROUTES ====================
app.get('/api/orders', verifyToken, async (req, res) => {
  const data = await Order.find().populate('customerId');
  res.json(data);
});
app.post('/api/orders', verifyToken, async (req, res) => {
  const item = new Order(req.body);
  await item.save();
  res.json(item);
});
app.put('/api/orders/:id', verifyToken, async (req, res) => {
  const item = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});
app.delete('/api/orders/:id', verifyToken, async (req, res) => {
  await Order.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// ==================== ORDER DETAIL ROUTES ====================
app.get('/api/orderdetails', verifyToken, async (req, res) => {
  const data = await OrderDetail.find().populate('productId').populate('orderId');
  res.json(data);
});
app.post('/api/orderdetails', verifyToken, async (req, res) => {
  const item = new OrderDetail(req.body);
  await item.save();
  res.json(item);
});
app.put('/api/orderdetails/:id', verifyToken, async (req, res) => {
  const item = await OrderDetail.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});
app.delete('/api/orderdetails/:id', verifyToken, async (req, res) => {
  await OrderDetail.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// ==================== REVENUE (Employee only) ====================
app.get('/api/revenue', verifyEmployee, async (req, res) => {
  try {
    const { year } = req.query;
    let match = { status: 'paid' };
    if (year) {
      match.createdAt = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      };
    }
    const revenue = await Order.aggregate([
      { $match: match },
      { $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        total: { $sum: '$totalAmount' }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    res.json(revenue);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== VIP CUSTOMERS (Employee only) ====================
app.get('/api/vip-customers', verifyEmployee, async (req, res) => {
  try {
    const { top = 5 } = req.query;
    const vips = await Order.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: '$customerId', totalSpent: { $sum: '$totalAmount' } } },
      { $sort: { totalSpent: -1 } },
      { $limit: Number(top) },
      { $lookup: { from: 'customers', localField: '_id', foreignField: '_id', as: 'customer' } },
      { $unwind: '$customer' }
    ]);
    res.json(vips);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== START SERVER ====================
app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});