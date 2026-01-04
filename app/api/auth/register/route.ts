import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
    let connection;
    try {
        const { businessName, firstName, lastName, email, phone, password } = await request.json();

        if (!businessName || !firstName || !lastName || !email || !password || !phone) {
            return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Check if user exists (global check)
        const [existing]: any = await connection.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            await connection.rollback();
            return NextResponse.json({ error: 'User already exists' }, { status: 409 });
        }

        // Generate slug
        const slug = businessName
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');

        // Step 1: Create Tenant
        // We might get duplicate slug error here if logic is simple
        const [tenantResult]: any = await connection.query(
            'INSERT INTO tenants (name, slug, status, created_at) VALUES (?, ?, ?, NOW())',
            [businessName, slug, 'active']
        );
        const tenantId = tenantResult.insertId;

        // Step 2: Create User (Owner)
        const hashedPassword = await bcrypt.hash(password, 10);
        const fullName = `${firstName} ${lastName}`;

        await connection.query(
            `INSERT INTO users (
                tenant_id, 
                name, 
                first_name, 
                last_name, 
                email, 
                password_hash, 
                phone, 
                role, 
                is_active, 
                created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
            [
                tenantId,
                fullName,
                firstName,
                lastName,
                email,
                hashedPassword,
                phone,
                'owner',
                true
            ]
        );

        // Step 3: Create Wallet
        await connection.query(
            'INSERT INTO wallets (tenant_id, balance, updated_at) VALUES (?, 0, NOW())',
            [tenantId]
        );

        await connection.commit();

        return NextResponse.json({ success: true, message: 'Registration successful' });

    } catch (error: any) {
        if (connection) await connection.rollback();
        console.error('Registration error:', error);

        // Handle unique constraint violation for slug or other fields
        if (error.code === 'ER_DUP_ENTRY') {
            if (error.message.includes('slug')) {
                return NextResponse.json({ error: 'Business name (slug) already taken' }, { status: 409 });
            }
        }

        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    } finally {
        if (connection) connection.release();
    }
}
