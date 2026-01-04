import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import pool from '@/lib/db';
import * as crypto from 'crypto';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key-change-it');

// Helper to get authenticated user
async function getUser(request: Request) {
    const session = (await cookies()).get('session')?.value;
    if (!session) return null;

    try {
        const { payload } = await jwtVerify(session, JWT_SECRET);
        return payload;
    } catch {
        return null;
    }
}


export async function GET(request: Request) {
    try {
        const user = await getUser(request);
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        // Optimize: Fetch products directly via JOIN with users table to get tenant_id context in one query
        const [products]: any = await pool.query(
            `SELECT p.* 
             FROM products p
             INNER JOIN users u ON p.tenant_id = u.tenant_id
             WHERE u.id = ?
             ORDER BY p.created_at DESC`,
            [user.sub]
        );

        return NextResponse.json({ success: true, products });

    } catch (error) {
        console.error('Fetch products error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const user = await getUser(request);
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { item_name, sku_code, category, price } = await request.json();

        // Validation
        if (!item_name || !sku_code || !price) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const id = crypto.randomUUID();

        // Optimize: Insert using SELECT from users to get tenant_id in single transaction ensuring data integrity
        const [result]: any = await pool.query(
            `INSERT INTO products (id, tenant_id, item_name, sku_code, category, price, created_at, updated_at) 
             SELECT ?, u.tenant_id, ?, ?, ?, ?, NOW(), NOW()
             FROM users u
             WHERE u.id = ?`,
            [id, item_name, sku_code, category, price, user.sub]
        );

        if (result.affectedRows === 0) {
            return NextResponse.json({ error: 'User or Tenant not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'Product added successfully', product: { id, item_name, sku_code, category, price } });

    } catch (error) {
        console.error('Create product error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
