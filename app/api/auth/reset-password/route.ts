import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { sendEmail } from '@/lib/mail';

export async function POST(request: Request) {
    let connection;
    try {
        const { email, otp, newPassword } = await request.json();

        if (!email || !otp || !newPassword) {
            return NextResponse.json({ error: 'Email, OTP, and New Password are required' }, { status: 400 });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Verify OTP
        const [resets]: any = await connection.query(
            'SELECT * FROM password_resets WHERE email = ? AND otp = ? AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1',
            [email, otp]
        );

        if (resets.length === 0) {
            await connection.rollback();
            return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
        }

        // OTP Valid, Update Password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Check if user exists first? (Already checked during OTP request but good to be safe)
        // Also we need to send email to owner. If the user IS the owner, that's fine.
        // The user said "send an email to the owner mail". I assume "owner" means the user themselves? 
        // Or if it's a tenant system, the "Owner" of the tenant?
        // Step 2 in previous request: "Create User (Owner)". So the user is an owner.
        // I will interpret "owner mail" as "the email of the account that was updated".

        const [updateResult]: any = await connection.query(
            'UPDATE users SET password_hash = ? WHERE email = ?',
            [hashedPassword, email]
        );

        if (updateResult.affectedRows === 0) {
            await connection.rollback();
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Delete used OTPs for this email? Or just the one used?
        // Let's delete all resets for this email to be clean.
        await connection.query('DELETE FROM password_resets WHERE email = ?', [email]);

        await connection.commit();

        // Send Confirmation Email
        const html = `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Password Changed Successfully</h2>
                <p>Hello,</p>
                <p>The password for your account associated with ${email} has been successfully changed.</p>
                <p>If you did not perform this action, please contact support immediately.</p>
            </div>
        `;

        // Send this asynchronously, don't block response
        sendEmail({
            to: email,
            subject: 'Password Changed Successfully - Shipping Dashboard',
            html
        }).catch(e => console.error('Failed to send confirmation email', e));

        return NextResponse.json({ success: true, message: 'Password changed successfully' });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Reset password error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    } finally {
        if (connection) connection.release();
    }
}
