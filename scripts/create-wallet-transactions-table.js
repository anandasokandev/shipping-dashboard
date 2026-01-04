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

        // Create wallet_transactions table
        // Adapting types to match existing schema (INT for IDs instead of UUID)
        await connection.query(`
            CREATE TABLE IF NOT EXISTS wallet_transactions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                wallet_id INT NOT NULL,
                tenant_id INT NOT NULL,
                txn_type VARCHAR(20) NOT NULL, -- credit | debit
                amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
                opening_balance DECIMAL(12,2) NOT NULL,
                closing_balance DECIMAL(12,2) NOT NULL,
                reference_type VARCHAR(30) NOT NULL, -- shipment | recharge | refund | adjustment | penalty
                reference_id VARCHAR(100),
                description TEXT,
                status VARCHAR(20) NOT NULL DEFAULT 'success',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                FOREIGN KEY (wallet_id) REFERENCES wallets(id),
                FOREIGN KEY (tenant_id) REFERENCES tenants(id)
            )
        `);
        console.log('Created wallet_transactions table');

        // Indexes
        const createIndex = async (query) => {
            try {
                await connection.query(query);
            } catch (e) {
                // Ignore "Duplicate key name" error (1061)
                if (e.errno !== 1061) console.log('Index creation note:', e.message);
            }
        };

        await createIndex(`CREATE INDEX idx_wallet_txn_wallet ON wallet_transactions(wallet_id)`);
        await createIndex(`CREATE INDEX idx_wallet_txn_tenant ON wallet_transactions(tenant_id)`);
        await createIndex(`CREATE INDEX idx_wallet_txn_ref ON wallet_transactions(reference_type, reference_id)`);
        await createIndex(`CREATE INDEX idx_wallet_txn_created ON wallet_transactions(created_at DESC)`);

        console.log('Created indexes');

        await connection.end();
        process.exit(0);

    } catch (error) {
        console.error('Error updating schema:', error);
        process.exit(1);
    }
}

updateSchema();
