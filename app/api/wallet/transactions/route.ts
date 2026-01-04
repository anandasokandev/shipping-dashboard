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

        // Fetch transactions for the user's wallet
        // We join users -> tenants -> wallets -> transactions
        // Assuming 1:1 user:tenant:wallet for now based on previous simple schema
        const query = `
            SELECT wt.*
            FROM users u
            JOIN wallets w ON u.tenant_id = w.tenant_id
            JOIN wallet_transactions wt ON w.id = wt.wallet_id
            WHERE u.id = ?
            ORDER BY wt.created_at DESC
            LIMIT 50
        `;

        const [rows]: any = await pool.query(query, [userId]);

        return NextResponse.json({ success: true, transactions: rows });

    } catch (error) {
        console.error('Fetch transactions error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
