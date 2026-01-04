const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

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
        } else {
            console.log('.env file not found');
        }
    } catch (e) {
        console.error('Error loading .env', e);
    }
}

loadEnv();

async function updateSchema() {
    try {
        let host = process.env.DB_HOST || 'localhost';
        if (host === 'localhost') host = '127.0.0.1';

        const connection = await mysql.createConnection({
            host: host,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        console.log('Connected to MySQL');

        // Create wallets table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS wallets (
                id INT AUTO_INCREMENT PRIMARY KEY,
                tenant_id INT NOT NULL,
                balance DECIMAL(10, 2) DEFAULT 0.00,
                currency VARCHAR(3) DEFAULT 'INR',
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
                UNIQUE KEY idx_tenant_wallet (tenant_id)
            )
        `);
        console.log('Created wallets table');

        await connection.end();
        process.exit(0);

    } catch (error) {
        console.error('Error updating schema:', error);
        process.exit(1);
    }
}

updateSchema();
