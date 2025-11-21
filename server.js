const express = require('express');
const cors = require('cors'); 
const { Pool } = require('pg'); 
const app = express();
const PORT = process.env.PORT || 3000; 

// ********************************************
// 1. CONFIGURATION DATABASE (PostgreSQL)
// ********************************************
// Pool kaysta3mel DATABASE_URL li ghadi tjib mn Railway
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false } 
});

// ********************************************
// 2. CONFIGURATION API & CORS
// ********************************************
// Kan-qblou l-requêtes mn ayi blassa l-test (F production khassk t-limiti)
app.use(cors()); 
app.use(express.json());

// ********************************************
// 3. INITIALISATION & CREATION USER TEST
// ********************************************
async function initializeDb() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL
            );
        `);
        // Kan-creeyiw l-user l-awel ("testuser" / "12345")
        const result = await pool.query('SELECT * FROM users WHERE username = $1', ['testuser']);
        if (result.rows.length === 0) {
            await pool.query('INSERT INTO users (username, password) VALUES ($1, $2)', ['testuser', '12345']);
            console.log('✅ Created test user: testuser/12345 (Persistent)');
        }
    } catch (err) {
        console.error('❌ Database Initialization Error. CHECK DATABASE_URL:', err.stack);
    }
}

// ********************************************
// 4. LOGIN API (L-ENDPOINT)
// ********************************************
app.post('/api/test/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }
  try {
    const result = await pool.query('SELECT * FROM users WHERE username = $1 AND password = $2', [username, password]);
    
    if (result.rows.length > 0) {
      return res.json({ message: 'Login Success!', user: result.rows[0].username });
    } else {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
  } catch (err) {
    console.error('Login Query Error:', err.stack);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
});

// ********************************************
// 5. LANCEMENT
// ********************************************
initializeDb().then(() => {
    app.listen(PORT, () => {
        console.log(`Node.js Server is running on port ${PORT}`);
    });
});