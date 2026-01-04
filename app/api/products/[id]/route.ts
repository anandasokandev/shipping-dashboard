import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import pool from '@/lib/db';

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


export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getUser(request);
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { id } = await params;
        const { item_name, sku_code, category, price, is_active } = await request.json();

        // Dynamic update based on provided fields
        const updates: any[] = [];
        const values: any[] = [];

        if (item_name !== undefined) { updates.push('p.item_name = ?'); values.push(item_name); }
        if (sku_code !== undefined) { updates.push('p.sku_code = ?'); values.push(sku_code); }
        if (category !== undefined) { updates.push('p.category = ?'); values.push(category); }
        if (price !== undefined) { updates.push('p.price = ?'); values.push(price); }
        if (is_active !== undefined) { updates.push('p.is_active = ?'); values.push(is_active); }

        if (updates.length > 0) {
            values.push(id, user.sub); // Use user.sub (u.id) to verify ownership/access

            // Optimize: Update using JOIN with users table to verify tenant ownership in single statement
            const [result]: any = await pool.query(
                `UPDATE products p
                 INNER JOIN users u ON p.tenant_id = u.tenant_id
                 SET ${updates.join(', ')}, p.updated_at = NOW()
                 WHERE p.id = ? AND u.id = ?`,
                values
            );

            if (result.affectedRows === 0) {
                return NextResponse.json({ error: 'Product not found or access denied' }, { status: 404 });
            }
        }

        return NextResponse.json({ success: true, message: 'Product updated successfully' });

    } catch (error) {
        console.error('Update product error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getUser(request);
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { id } = await params;

        // Optimize: Fetch product using JOIN with users to verify tenant access in one query
        const [rows]: any = await pool.query(
            `SELECT p.* 
             FROM products p
             INNER JOIN users u ON p.tenant_id = u.tenant_id
             WHERE p.id = ? AND u.id = ?`,
            [id, user.sub]
        );

        if (rows.length === 0) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, product: rows[0] });

    } catch (error: any) {
        console.error('Fetch product error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
