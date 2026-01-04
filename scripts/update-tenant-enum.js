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

        const connectionObject = {
            host: host,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        };

        console.log('Connecting to DB...');
        const connection = await mysql.createConnection(connectionObject);
        console.log('Connected to MySQL');

        // Check if tenants table exists
        const [tables] = await connection.query("SHOW TABLES LIKE 'tenants'");
        if (tables.length === 0) {
            console.log('Tenants table does not exist. Please run previous migration first.');
            process.exit(1);
        }

        // Check columns to identify the correct field name (user said 'active' field, likely 'status')
        const [columns] = await connection.query("SHOW COLUMNS FROM tenants");
        const statusColumn = columns.find(c => c.Field === 'status');
        const activeColumn = columns.find(c => c.Field === 'active');

        if (statusColumn) {
            console.log('Found "status" column. Modifying to ENUM...');
            await connection.query(`
                ALTER TABLE tenants 
                MODIFY COLUMN status ENUM('active', 'suspended', 'kyc_pending') DEFAULT 'active'
            `);
            console.log('Updated tenants.status to ENUM');
        } else if (activeColumn) {
            console.log('Found "active" column instead of "status". Modifying to ENUM...');
            await connection.query(`
                ALTER TABLE tenants 
                MODIFY COLUMN active ENUM('active', 'suspended', 'kyc_pending') DEFAULT 'active'
            `);
            console.log('Updated tenants.active to ENUM');
        } else {
            // If neither exists, create 'status'
            console.log('Neither "status" nor "active" column found. Adding "status" ENUM column...');
            await connection.query(`
                ALTER TABLE tenants 
                ADD COLUMN status ENUM('active', 'suspended', 'kyc_pending') DEFAULT 'active'
            `);
        }

        console.log('Schema update complete');
        await connection.end();
        process.exit(0);

    } catch (error) {
        console.error('Error updating schema:', error);
        process.exit(1);
    }
}

updateSchema();
