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

        // Create payment_transactions table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS payment_transactions (
                order_id VARCHAR(50) PRIMARY KEY,
                tenant_id INT NOT NULL,
                payment_session_id VARCHAR(255),
                amount DECIMAL(12, 2) NOT NULL,
                currency VARCHAR(3) DEFAULT 'INR',
                status VARCHAR(20) DEFAULT 'PENDING',
                -- PENDING, SUCCESS, FAILED, USER_DROPPED
                
                gateway_reference_id VARCHAR(100),
                -- Cashfree reference ID usually
                
                payment_method VARCHAR(50),
                -- CARD, UPI, NETBANKING etc.
                
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                FOREIGN KEY (tenant_id) REFERENCES tenants(id)
            )
        `);
        console.log('Created payment_transactions table');

        // Indexes
        const createIndex = async (query) => {
            try { await connection.query(query); } catch (e) {
                if (e.errno !== 1061) console.log('Index note:', e.message);
            }
        };

        await createIndex(`CREATE INDEX idx_pay_txn_tenant ON payment_transactions(tenant_id)`);
        await createIndex(`CREATE INDEX idx_pay_txn_status ON payment_transactions(status)`);
        await createIndex(`CREATE INDEX idx_pay_txn_date ON payment_transactions(created_at DESC)`);

        console.log('Created indexes');

        await connection.end();
        process.exit(0);

    } catch (error) {
        console.error('Error updating schema:', error);
        process.exit(1);
    }
}

updateSchema();
