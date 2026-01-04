import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import pool from '@/lib/db';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key-change-it');

export async function GET(request: Request) {
    try {
        const session = (await cookies()).get('session')?.value;

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { payload } = await jwtVerify(session, JWT_SECRET);
        const userId = payload.sub;

        // Fetch User, Tenant, and Wallet details
        const [rows]: any = await pool.query(`
            SELECT 
                u.id, u.first_name, u.last_name, u.email, u.phone, u.role, u.is_active,
                t.id as tenant_id, t.name as business_name, t.slug, t.status as tenant_status,
                w.balance, w.currency
            FROM users u
            LEFT JOIN tenants t ON u.tenant_id = t.id
            LEFT JOIN wallets w ON t.id = w.tenant_id
            WHERE u.id = ?
        `, [userId]);

        if (rows.length === 0) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const user = rows[0];

        // Format response
        const userData = {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            is_active: user.is_active,
            tenant: {
                id: user.tenant_id,
                name: user.business_name,
                slug: user.slug,
                status: user.tenant_status
            },
            wallet: {
                balance: user.balance || 0,
                currency: user.currency || 'INR'
            }
        };

        return NextResponse.json({ success: true, user: userData });

    } catch (error) {
        console.error('Fetch user error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const session = (await cookies()).get('session')?.value;

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { payload } = await jwtVerify(session, JWT_SECRET);
        const userId = payload.sub;

        const { first_name, last_name, phone } = await request.json();

        // Basic validation
        if (!first_name || !last_name) {
            return NextResponse.json({ error: 'First Name and Last Name are required' }, { status: 400 });
        }

        // Update User
        await pool.query(
            'UPDATE users SET first_name = ?, last_name = ?, phone = ? WHERE id = ?',
            [first_name, last_name, phone, userId]
        );

        return NextResponse.json({ success: true, message: 'Profile updated successfully' });

    } catch (error) {
        console.error('Update user error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
