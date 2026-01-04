import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import pool from '@/lib/db';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key-change-it');

// Cashfree API endpoints
const CASHFREE_API_URL = "https://api.cashfree.com/pg/orders";

export async function POST(request: Request) {
    let connection;
    try {
        console.log('Cashfree Config Check:', {
            appId: process.env.CASHFREE_APP_ID ? 'Set' : 'Missing',
            secret: process.env.CASHFREE_SECRET_KEY ? 'Set' : 'Missing',
            url: process.env.NEXT_PUBLIC_APP_URL
        });

        const session = (await cookies()).get('session')?.value;
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { payload: jwtPayload } = await jwtVerify(session, JWT_SECRET);
        const userId = jwtPayload.sub;

        const body = await request.json();
        const { amount, phone } = body;

        if (!amount || amount < 1) {
            return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
        }

        connection = await pool.getConnection();

        // Get Tenant Info
        const [rows]: any = await connection.query(`
            SELECT t.id as tenant_id, u.email, u.phone as user_phone, u.first_name 
            FROM users u 
            JOIN tenants t ON u.tenant_id = t.id 
            WHERE u.id = ?
        `, [userId]);

        if (rows.length === 0) {
            return NextResponse.json({ error: "User/Tenant not found" }, { status: 404 });
        }

        const user = rows[0];
        const tenantId = user.tenant_id;
        const customerPhone = phone || user.user_phone || "9999999999";

        // Use a clearer Order ID format
        const orderId = `RCHG_${tenantId}_${Date.now()}`;

        const sanitizedCustomerId = `CUST_${userId}`.replace(/[^a-zA-Z0-9._-]/g, '');
        const sanitizedPhone = customerPhone.replace(/\D/g, '').slice(-10);

        // Validate return URL - must be HTTPS for production
        const appUrl = process.env.NEXT_PUBLIC_APP_URL;
        if (!appUrl || !appUrl.startsWith('https://')) {
            return NextResponse.json({
                error: "Configuration Error: NEXT_PUBLIC_APP_URL must be set to an HTTPS URL for production payments."
            }, { status: 500 });
        }

        // Create Order via Cashfree REST API
        const requestData = {
            order_id: orderId,
            order_amount: parseFloat(amount),
            order_currency: "INR",
            customer_details: {
                customer_id: sanitizedCustomerId,
                customer_phone: sanitizedPhone.length >= 10 ? sanitizedPhone : "9999999999",
                customer_email: user.email || "support@example.com",
                customer_name: (user.first_name || "User").replace(/[^a-zA-Z0-9\s]/g, '')
            },
            order_meta: {
                return_url: `${appUrl}/wallet/recharge/status?order_id=${orderId}`
            }
        };

        console.log("Cashfree Request:", requestData);

        const response = await fetch(CASHFREE_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-version": "2023-08-01",
                "x-client-id": process.env.CASHFREE_APP_ID || "",
                "x-client-secret": process.env.CASHFREE_SECRET_KEY || ""
            },
            body: JSON.stringify(requestData)
        });

        const responseData = await response.json();
        console.log("Cashfree Response:", responseData);

        if (!response.ok) {
            throw new Error(responseData.message || "Cashfree API Error");
        }

        const paymentSessionId = responseData.payment_session_id;

        if (!paymentSessionId) {
            throw new Error("Failed to generate payment session");
        }

        // Save to payment_transactions (PENDING)
        await connection.query(`
            INSERT INTO payment_transactions 
            (order_id, tenant_id, amount, currency, status, payment_session_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, NOW())
        `, [orderId, tenantId, amount, 'INR', 'PENDING', paymentSessionId]);

        return NextResponse.json({
            success: true,
            payment_session_id: paymentSessionId,
            order_id: orderId
        });

    } catch (error: any) {
        console.error('Create Recharge Error:', error);
        return NextResponse.json({
            error: error.message || 'Internal Server Error',
            details: error.response?.data || 'No additional details'
        }, { status: 500 });
    } finally {
        if (connection) connection.release();
    }
}
