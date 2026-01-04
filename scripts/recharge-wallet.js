const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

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

async function rechargeWallet() {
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

        // Target user (the one logged in/creating orders)
        // Usually tenant_id 1
        const tenantId = 1;

        // Check if wallet exists
        const [rows] = await connection.query('SELECT * FROM wallets WHERE tenant_id = ?', [tenantId]);

        if (rows.length === 0) {
            // Create wallet
            await connection.query('INSERT INTO wallets (tenant_id, balance) VALUES (?, ?)', [tenantId, 5000.00]);
            console.log('Created wallet for tenant 1 with balance 5000');
        } else {
            // Update balance
            await connection.query('UPDATE wallets SET balance = 5000.00 WHERE tenant_id = ?', [tenantId]);
            console.log('Updated wallet balance for tenant 1 to 5000');
        }

        await connection.end();
        process.exit(0);

    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

rechargeWallet();
