import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import pool from '@/lib/db';
import { sendEmail } from '@/lib/mail';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key-change-it');

export async function POST(request: Request) {
    try {
        const session = (await cookies()).get('session')?.value;
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { payload } = await jwtVerify(session, JWT_SECRET);
        const userId = payload.sub;

        const { newEmail } = await request.json();

        if (!newEmail || !/^\S+@\S+\.\S+$/.test(newEmail)) {
            return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
        }

        // Check if email already used by another user
        const [existing]: any = await pool.query('SELECT id FROM users WHERE email = ? AND id != ?', [newEmail, userId]);
        if (existing.length > 0) {
            return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
        }

        // Generate OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

        // Store OTP
        // First clean up old requests for this user
        await pool.query('DELETE FROM email_verifications WHERE user_id = ?', [userId]);

        await pool.query(
            'INSERT INTO email_verifications (user_id, new_email, otp, expires_at) VALUES (?, ?, ?, ?)',
            [userId, newEmail, otp, expiresAt]
        );

        // Send Email
        await sendEmail({
            to: newEmail,
            subject: 'Verify your new email address',
            html: `
                <p>Hello,</p>
                <p>You requested to change your email address to this one.</p>
                <p>Your verification code is: <strong>${otp}</strong></p>
                <p>This code will expire in 15 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
            `,
        });

        return NextResponse.json({ success: true, message: 'OTP sent to new email' });

    } catch (error) {
        console.error('Request email change error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
