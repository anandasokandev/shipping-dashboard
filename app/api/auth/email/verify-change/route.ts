import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import pool from '@/lib/db';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key-change-it');

export async function POST(request: Request) {
    try {
        const session = (await cookies()).get('session')?.value;
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { payload } = await jwtVerify(session, JWT_SECRET);
        const userId = payload.sub;

        const { otp } = await request.json();

        if (!otp) {
            return NextResponse.json({ error: 'OTP is required' }, { status: 400 });
        }

        // Verify OTP
        const [rows]: any = await pool.query(
            'SELECT * FROM email_verifications WHERE user_id = ? AND otp = ? AND expires_at > NOW()',
            [userId, otp]
        );

        if (rows.length === 0) {
            return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
        }

        const verification = rows[0];
        const newEmail = verification.new_email;

        // Update User Email
        await pool.query('UPDATE users SET email = ? WHERE id = ?', [newEmail, userId]);

        // Clean up
        await pool.query('DELETE FROM email_verifications WHERE id = ?', [verification.id]);

        return NextResponse.json({ success: true, message: 'Email updated successfully' });

    } catch (error) {
        console.error('Verify email change error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
