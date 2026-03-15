const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// Frontend fayllarini (html, css, js, images) server orqali ko'rsatish
app.use(express.static(path.join(__dirname)));

// Asosiy sahifa (root) uchun index.html faylini yuborish
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// --- DATABASE LOGIC (JSON file) ---
const DB_FILE = path.join(__dirname, 'db.json');

const getData = () => {
  if (!fs.existsSync(DB_FILE))
    return {
      users: [],
      orders: [],
      jobApplications: [],
      products: [],
      chats: [],
    };
  return JSON.parse(fs.readFileSync(DB_FILE));
};

const saveData = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// --- AUTHENTICATION ---
app.post('/api/register', async (req, res) => {
  const db = getData();
  const { name, email, password } = req.body;
  const cleanEmail = email ? email.toLowerCase().trim() : '';

  if (db.users.find((u) => u.email === cleanEmail)) {
    return res.status(400).json({ message: 'Bu email band' });
  }

  // Xavfsizlik: Parolni shifrlash
  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: Date.now(),
    name,
    email: cleanEmail,
    password: hashedPassword,
    role: cleanEmail === 'admin@gmail.com' ? 'admin' : 'user',
  };

  db.users.push(newUser);
  saveData(db);
  res.json({
    message: "Ro'yxatdan o'tdingiz",
    user: { name, email: cleanEmail },
  });
});

app.post('/api/login', async (req, res) => {
  const db = getData();
  const { email, password } = req.body;

  // Emailni tozalash (kichik harf va probelsiz)
  const cleanEmail = email ? email.toLowerCase().trim() : '';
  const user = db.users.find((u) => u.email === cleanEmail);

  // Maxsus Admin kirish (Parol: admin)
  if (cleanEmail === 'admin@gmail.com' && password === 'admin') {
    return res.json({
      message: 'Xush kelibsiz Admin',
      user: { name: 'Admin', email: 'admin@gmail.com', role: 'admin' },
    });
  }

  if (!user) return res.status(401).json({ message: 'Email yoki parol xato' });

  // Xavfsizlik: Shifrlangan parolni solishtirish
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch)
    return res.status(401).json({ message: 'Email yoki parol xato' });

  res.json({
    message: 'Xush kelibsiz',
    user: {
      name: user.name,
      email: user.email,
      profilePic: user.profilePic || '',
      role: user.role || 'user',
    },
  });
});

// --- PROFILE UPDATE ---
app.post('/api/update-profile', (req, res) => {
  const db = getData();
  const { email, name, password, profilePic } = req.body;
  const userIndex = db.users.findIndex((u) => u.email === email);

  if (userIndex === -1)
    return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });

  if (name) db.users[userIndex].name = name;
  if (password) db.users[userIndex].password = password;
  if (profilePic) db.users[userIndex].profilePic = profilePic;

  saveData(db);
  res.json({
    message: 'Profil muvaffaqiyatli yangilandi',
    user: db.users[userIndex],
  });
});

// --- PUBLIC API ---
app.get('/api/products', (req, res) => {
  const db = getData();
  res.json(db.products || []);
});

// Foydalanuvchining buyurtmalarini olish
app.get('/api/user/orders/:name', (req, res) => {
  const db = getData();
  const userOrders = db.orders.filter((o) => o.user === req.params.name);
  res.json(userOrders);
});

// --- CART & ORDERS ---
app.post('/api/checkout', (req, res) => {
  const db = getData();
  const { user, items, total } = req.body;
  const order = {
    id: db.orders.length + 1,
    user,
    items,
    total,
    status: 'Kutilmoqda', // Yangi buyurtma holati
    date: new Date(),
  };
  db.orders.push(order);
  saveData(db);
  console.log('Yangi buyurtma:', order);
  res.json({
    success: true,
    message: 'Buyurtma qabul qilindi',
    orderId: order.id,
  });
});

// --- ADMIN API PROTECTION MIDDLEWARE ---
const isAdmin = (req, res, next) => {
  // Haqiqiy loyihada bu yerda JWT token tekshiriladi
  // Hozircha oddiyroq xavfsizlik uchun header orqali tekshiramiz
  const userRole = req.headers['x-user-role'];
  if (userRole === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Ruxsat etilmadi! Faqat adminlar uchun.' });
  }
};

// --- ADMIN API ---
// Barcha ma'lumotlarni olish (Stats)
app.get('/api/admin/data', isAdmin, (req, res) => {
  const db = getData();
  res.json(db);
});

// Buyurtma holatini yangilash
app.post('/api/admin/orders/:id/status', isAdmin, (req, res) => {
  const db = getData();
  const { status } = req.body;
  const orderIndex = db.orders.findIndex(
    (o) => o.id === parseInt(req.params.id)
  );
  if (orderIndex === -1) return res.status(404).json({ message: 'Topilmadi' });

  db.orders[orderIndex].status = status;
  saveData(db);
  res.json({ success: true, message: 'Holat yangilandi' });
});

// Mahsulot qo'shish
app.post('/api/admin/products', (req, res) => {
  const db = getData();
  const newProduct = { ...req.body, id: Date.now() };
  db.products = db.products || [];
  db.products.push(newProduct);
  saveData(db);
  res.json({ success: true, product: newProduct });
});

// Mahsulotni o'chirish
app.delete('/api/admin/products/:id', (req, res) => {
  const db = getData();
  const id = parseInt(req.params.id);
  db.products = db.products.filter((p) => p.id !== id);
  saveData(db);
  res.json({ success: true });
});

// Buyurtmani o'chirish
app.delete('/api/admin/orders/:id', (req, res) => {
  const db = getData();
  const id = parseInt(req.params.id);
  db.orders = db.orders.filter((o) => o.id !== id);
  saveData(db);
  res.json({ success: true });
});

// --- CHAT API (SUPPORT) ---
// Xabar yuborish (User yoki Admin)
app.post('/api/chat/send', (req, res) => {
  const db = getData();
  // userEmail: kim bilan gaplashilyapti (foydalanuvchi emaili)
  // sender: 'user' yoki 'admin'
  const { userEmail, sender, message } = req.body;

  if (!db.chats) db.chats = [];

  let chatSession = db.chats.find((c) => c.userEmail === userEmail);
  if (!chatSession) {
    chatSession = { userEmail, messages: [] };
    db.chats.push(chatSession);
  }

  chatSession.messages.push({
    sender,
    text: message,
    time: new Date(),
  });

  saveData(db);
  res.json({ success: true });
});

// Xabarlarni olish
app.get('/api/chat/:userEmail', (req, res) => {
  const db = getData();
  if (!db.chats) db.chats = [];
  const chatSession = db.chats.find(
    (c) => c.userEmail === req.params.userEmail
  );
  res.json(chatSession ? chatSession.messages : []);
});

// --- CAREER ---
app.post('/api/apply', (req, res) => {
  const db = getData();
  const application = { ...req.body, date: new Date() };
  db.jobApplications.push(application);
  saveData(db);
  res.json({ message: 'Ariza serverga saqlandi' });
});

// Xatoliklarni ushlash
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Serverda ichki xatolik yuz berdi!');
});

app
  .listen(PORT, () => {
    console.log(`Server http://localhost:${PORT} da ishlamoqda`);
  })
  .on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Xato: ${PORT}-port band. Iltimos boshqa port tanlang yoki joriy jarayonni to'xtating.`
      );
    } else {
      console.error(err);
    }
  });
