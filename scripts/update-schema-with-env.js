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
                    const value = match[2].trim().replace(/^["']|["']$/g, ''); // start/end quotes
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

        console.log('Connecting to DB with:', { ...connectionObject, password: '***' });

        // Try connecting
        const connection = await mysql.createConnection(connectionObject);

        console.log('Connected to MySQL');

        // Create tenants table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS tenants (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                slug VARCHAR(191) NOT NULL UNIQUE,
                status VARCHAR(50) DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Tenants table created');

        // Check if users table has the new columns
        const [columns] = await connection.query('SHOW COLUMNS FROM users');
        const columnNames = columns.map(c => c.Field);

        if (!columnNames.includes('tenant_id')) {
            await connection.query('ALTER TABLE users ADD COLUMN tenant_id INT');
            // Check if user exists before adding FK constraint? No, schema first.
            await connection.query('ALTER TABLE users ADD CONSTRAINT fk_users_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id)');
            console.log('Added tenant_id to users');
        }

        if (!columnNames.includes('role')) {
            await connection.query("ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT 'user'");
            console.log('Added role to users');
        }

        if (!columnNames.includes('is_active')) {
            await connection.query('ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT TRUE');
            console.log('Added is_active to users');
        }

        if (!columnNames.includes('phone')) {
            await connection.query('ALTER TABLE users ADD COLUMN phone VARCHAR(50)');
            console.log('Added phone to users');
        }

        if (!columnNames.includes('name')) {
            await connection.query('ALTER TABLE users ADD COLUMN name VARCHAR(255)');
            console.log('Added name to users');
        }

        if (columnNames.includes('password') && !columnNames.includes('password_hash')) {
            await connection.query('ALTER TABLE users CHANGE COLUMN password password_hash VARCHAR(255) NOT NULL');
            console.log('Renamed password to password_hash');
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
