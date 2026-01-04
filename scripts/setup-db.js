const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Manual .env parser
function loadEnv() {
    try {
        const envPath = path.resolve(__dirname, '../.env');
        if (fs.existsSync(envPath)) {
            const data = fs.readFileSync(envPath, 'utf8');
            data.split('\n').forEach(line => {
                const match = line.match(/^([^=]+)=(.*)$/);
                if (match) {
                    const key = match[1].trim();
                    const value = match[2].trim().replace(/^["']|["']$/g, '');
                    process.env[key] = value;
                }
            });
            console.log('Loaded .env file');
        }
    } catch (e) {
        console.error('Error loading .env', e);
    }
}

loadEnv();

async function setup() {
    try {
        let host = process.env.DB_HOST || 'localhost';
        if (host === 'localhost') host = '127.0.0.1';

        const connection = await mysql.createConnection({
            host: host,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            port: process.env.DB_PORT || 3306
        });

        console.log('Connected to MySQL');

        const dbName = process.env.DB_NAME || 'shipping_dashboard';
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
        console.log(`Database ${dbName} created or exists`);

        await connection.changeUser({ database: dbName });

        const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL,
        email VARCHAR(191) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

        await connection.query(createUsersTable);
        console.log('Users table created or exists');

        // Check if any user exists, if not create a test one
        const [rows] = await connection.query('SELECT * FROM users LIMIT 1');
        if (rows.length === 0) {
            // Create a test user
            const testPassword = process.env.TEST_USER_PASSWORD || 'changeme123';
            const hashedPassword = await bcrypt.hash(testPassword, 10);
            await connection.query(
                'INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)',
                ['Test', 'User', 'test@example.com', hashedPassword]
            );
            console.log('Created test user: test@example.com');
        }

        await connection.end();
        console.log('Setup complete');
        process.exit(0);
    } catch (error) {
        console.error('Error setting up database:', error);
        process.exit(1);
    }
}

setup();
