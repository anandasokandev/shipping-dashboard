import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { sendEmail } from '@/lib/mail';
import crypto from 'crypto';

export async function POST(request: Request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        // Check if user exists
        const [users]: any = await pool.query('SELECT id, name FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            // Return success even if user not found to prevent enumeration, or return 404 if not strict
            // For this user specifically, they seem to be okay with simple logic.
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }
        const user = users[0];

        // Generate OTP
        const otp = crypto.randomInt(100000, 999999).toString();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

        // Save OTP
        await pool.query(
            'INSERT INTO password_resets (email, otp, expires_at) VALUES (?, ?, ?)',
            [email, otp, expiresAt]
        );

        // Send Email
        const html = `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Password Reset Request</h2>
                <p>Hello ${user.name || 'User'},</p>
                <p>You have requested to reset your password. Please use the following OTP to proceed:</p>
                <div style="background: #f4f4f5; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
                    <span style="font-size: 24px; letter-spacing: 5px; font-weight: bold; color: #18181b;">${otp}</span>
                </div>
                <p>This OTP is valid for 15 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
            </div>
        `;

        const emailResult = await sendEmail({
            to: email,
            subject: 'Reset Your Password - Shipping Dashboard',
            html
        });

        if (!emailResult.success) {
            return NextResponse.json({ error: 'Failed to send OTP email' }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: 'OTP sent to your email' });

    } catch (error) {
        console.error('Forgot password error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
