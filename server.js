const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = 'homefeast_secret_key_2024'; // In production, use env variable

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// Multer Storage for Images
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './uploads';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir);
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage });

// Helper function to verify JWT
const authenticate = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = decoded;
        next();
    });
};

// --- AUTH ROUTES ---

app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, role, cuisine, location, description } = req.body;
    const db = readDB();
    
    if (db.users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
        id: uuidv4(),
        name,
        email,
        password: hashedPassword,
        role,
        ...(role === 'cook' && { 
            cuisine, 
            location, 
            description, 
            status: 'pending' // Cooks need admin approval
        }),
        createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDB(db);
    res.status(201).json({ message: 'User registered successfully', user: { id: newUser.id, name, email, role } });
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    const user = db.users.find(u => u.email === email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.role === 'cook' && user.status === 'pending') {
        return res.status(403).json({ error: 'Your account is pending approval from admin' });
    }

    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, SECRET_KEY, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// --- FOOD ITEMS ROUTES ---

app.get('/api/items', (req, res) => {
    const db = readDB();
    let { q, type, minPrice, maxPrice } = req.query;
    let items = db.items;

    // Filter by search query
    if (q) items = items.filter(i => i.name.toLowerCase().includes(q.toLowerCase()));
    if (type && type !== 'All') items = items.filter(i => i.type === type);
    if (minPrice) items = items.filter(i => i.price >= parseFloat(minPrice));
    if (maxPrice) items = items.filter(i => i.price <= parseFloat(maxPrice));

    res.json(items); // Return all items, frontend can handle display
});

app.get('/api/items/:id', (req, res) => {
    const db = readDB();
    const item = db.items.find(i => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
});

app.get('/api/items/:id/related', (req, res) => {
    const db = readDB();
    const item = db.items.find(i => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });

    // Show items of same category or type, excluding the current one
    const related = db.items
        .filter(i => i.id !== item.id && (i.category === item.category || i.type === item.type))
        .slice(0, 4);
    res.json(related);
});

app.post('/api/items', authenticate, upload.single('image'), (req, res) => {
    if (req.user.role !== 'cook') return res.status(403).json({ error: 'Only cooks can add items' });
    
    const { name, description, price, type } = req.body;
    const db = readDB();
    
    const newItem = {
        id: uuidv4(),
        cookId: req.user.id,
        name,
        description,
        price: parseFloat(price),
        type,
        image: req.file ? `/uploads/${req.file.filename}` : null,
        createdAt: new Date().toISOString()
    };

    db.items.push(newItem);
    writeDB(db);
    res.status(201).json(newItem);
});

app.patch('/api/items/:id', authenticate, upload.single('image'), (req, res) => {
    const { name, description, price, type } = req.body;
    const db = readDB();
    const itemIndex = db.items.findIndex(i => i.id === req.params.id);

    if (itemIndex === -1) return res.status(404).json({ error: 'Item not found' });
    
    // Ownership check
    if (db.items[itemIndex].cookId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized' });
    }

    const updatedItem = {
        ...db.items[itemIndex],
        ...(name && { name }),
        ...(description && { description }),
        ...(price && { price: parseFloat(price) }),
        ...(type && { type }),
        ...(req.file && { image: `/uploads/${req.file.filename}` }),
        updatedAt: new Date().toISOString()
    };

    db.items[itemIndex] = updatedItem;
    writeDB(db);
    res.json(updatedItem);
});

app.delete('/api/items/:id', authenticate, (req, res) => {
    const db = readDB();
    const itemIndex = db.items.findIndex(i => i.id === req.params.id);
    
    if (itemIndex === -1) return res.status(404).json({ error: 'Item not found' });
    if (db.items[itemIndex].cookId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized' });
    }

    db.items.splice(itemIndex, 1);
    writeDB(db);
    res.json({ message: 'Item deleted' });
});

// --- ORDERS ROUTES ---

app.post('/api/orders', authenticate, (req, res) => {
    const { itemId, type, subscriptionType, paymentMethod, address } = req.body;
    const db = readDB();
    const item = db.items.find(i => i.id === itemId);
    
    if (!item) return res.status(404).json({ error: 'Item not found' });

    const newOrder = {
        id: uuidv4(),
        userId: req.user.id,
        userName: req.user.name,
        cookId: item.cookId,
        itemId,
        itemName: item.name,
        itemPrice: item.price,
        restaurantName: item.restaurantName,
        type, // one-time or subscription
        subscriptionType: type === 'subscription' ? subscriptionType : null,
        paymentMethod: paymentMethod || 'Online',
        address: address || 'No address provided',
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    db.orders.push(newOrder);
    writeDB(db);
    res.status(201).json(newOrder);
});

app.get('/api/orders/my', authenticate, (req, res) => {
    const db = readDB();
    let orders;
    if (req.user.role === 'user') {
        orders = db.orders.filter(o => o.userId === req.user.id);
    } else if (req.user.role === 'cook') {
        orders = db.orders.filter(o => o.cookId === req.user.id);
    } else {
        orders = db.orders;
    }
    res.json(orders);
});

app.patch('/api/orders/:id', authenticate, (req, res) => {
    const { status } = req.body;
    const db = readDB();
    const order = db.orders.find(o => o.id === req.params.id);

    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.cookId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized' });
    }

    order.status = status;
    writeDB(db);
    res.json(order);
});

// --- ADMIN ROUTES ---

app.get('/api/admin/users', authenticate, (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const db = readDB();
    res.json(db.users.map(({ password, ...u }) => u));
});

app.patch('/api/admin/cooks/:id/approve', authenticate, (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const db = readDB();
    const user = db.users.find(u => u.id === req.params.id);
    if (!user || user.role !== 'cook') return res.status(404).json({ error: 'Cook not found' });
    
    user.status = 'approved';
    writeDB(db);
    res.json({ message: 'Cook approved', user });
});

app.get('/api/admin/stats', authenticate, (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const db = readDB();
    res.json({
        totalUsers: db.users.length,
        totalCooks: db.users.filter(u => u.role === 'cook').length,
        totalOrders: db.orders.length,
        totalItems: db.items.length
    });
});

// --- SEED ADMIN DATA IF DB EMPTY ---
const initAdmin = () => {
    const db = readDB();
    if (db.users.length === 0) {
        const hashedPassword = bcrypt.hashSync('admin123', 10);
        db.users.push({
            id: uuidv4(),
            name: 'System Admin',
            email: 'admin@homefeast.com',
            password: hashedPassword,
            role: 'admin',
            createdAt: new Date().toISOString()
        });
        writeDB(db);
        console.log('Seed: Admin user created (admin@homefeast.com / admin123)');
    }
};
initAdmin();

// Serve frontend in production
app.get('{/*path}', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
