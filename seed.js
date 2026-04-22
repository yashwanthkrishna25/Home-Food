const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'db', 'data.json');

const readDB = () => {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return { users: [], items: [], orders: [], reviews: [] };
    }
};

const writeDB = (data) => {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
};

const foodImages = [
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80',
    'https://images.unsplash.com/photo-1567620905732-2d1ec7bb7445?w=500&q=80',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80',
    'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=500&q=80',
    'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&q=80',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&q=80',
    'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=500&q=80',
    'https://images.unsplash.com/photo-1493770348161-369560ae357d?w=500&q=80',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&q=80',
    'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=500&q=80'
];

const cuisines = ['Indian', 'Chinese', 'Italian', 'Mexican', 'Continental', 'Thai'];
const foodNames = [
    'Paneer Butter Masala', 'Chicken Biryani', 'Margarita Pizza', 'Tacos Al Pastor', 'Pad Thai',
    'Sushi Platter', 'Veg Hakka Noodles', 'Butter Chicken', 'Masala Dosa', 'Greek Salad',
    'Dal Makhani', 'Lamb Kebabs', 'Fish and Chips', 'Pasta Carbonara', 'Veg Burger',
    'Chicken Wings', 'Beef Steak', 'Ramen Bowl', 'Falafel Wrap', 'Dim Sums',
    'Aloo Paratha', 'Mutton Curry', 'Garlic Bread', 'Nachos Supreme', 'Spring Rolls',
    'Chole Bhature', 'Grilled Salmon', 'Mushroom Risotto', 'Prawn Tempura', 'Egg Fried Rice'
];

async function seed() {
    const db = readDB();
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create 5 Mock Cooks if they don't exist
    const cooks = [];
    const restaurantNames = ['The Spicy Spoon', 'Homemade Bliss', 'Tiffin Tales', 'Flavor Town', 'Kitchen Queen', 'Gourmet Express'];
    
    for (let i = 0; i < 6; i++) {
        const cookId = uuidv4();
        const cook = {
            id: cookId,
            name: `Chef ${String.fromCharCode(65 + i)}`,
            restaurantName: restaurantNames[i],
            email: `cook${i + 1}@example.com`,
            password: hashedPassword,
            role: 'cook',
            cuisine: cuisines[i % cuisines.length],
            location: 'Local City',
            description: `Expert in authentic ${cuisines[i % cuisines.length]} cuisine.`,
            status: 'approved',
            createdAt: new Date().toISOString()
        };
        db.users.push(cook);
        cooks.push(cook);
    }

    // Create 60 items
    db.items = []; // Clear existing items for clean seeding
    for (let i = 0; i < 60; i++) {
        const cook = cooks[i % cooks.length];
        const foodName = foodNames[i % foodNames.length] + (i > 29 ? ' Special' : '');
        const item = {
            id: uuidv4(),
            cookId: cook.id,
            cookName: cook.name,
            restaurantName: cook.restaurantName,
            name: foodName,
            description: `Delicious ${foodName} made with fresh ingredients and authentic ${cook.cuisine} style. Perfect for a hearty meal.`,
            price: Math.floor(Math.random() * (50 - 10 + 1)) + 10,
            type: i % 3 === 0 ? 'Non-Veg' : 'Veg',
            image: foodImages[i % foodImages.length],
            rating: (Math.random() * (5 - 3.5) + 3.5).toFixed(1),
            numReviews: Math.floor(Math.random() * 500) + 10,
            category: cuisines[i % cuisines.length],
            createdAt: new Date().toISOString()
        };
        db.items.push(item);
    }

    writeDB(db);
    console.log('Successfully seeded 6 cooks and 60 food items.');
}

seed();
