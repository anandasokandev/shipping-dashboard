import { NextResponse } from 'next/server';
import pool from '@/lib/db';

// Cashfree API endpoint for fetching order payments
const CASHFREE_API_URL = "https://api.cashfree.com/pg/orders";

export async function POST(request: Request) {
    let connection;
    try {
        const body = await request.json();
        const { order_id } = body;

        if (!order_id) {
            return NextResponse.json({ error: "Order ID required" }, { status: 400 });
        }

        connection = await pool.getConnection();

        // Check current status in DB
        const [rows]: any = await connection.query('SELECT * FROM payment_transactions WHERE order_id = ?', [order_id]);
        if (rows.length === 0) {
            return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
        }
        const txn = rows[0];

        if (txn.status === 'SUCCESS') {
            return NextResponse.json({ success: true, status: 'SUCCESS', message: 'Already processed' });
        }

        // Verify with Cashfree via REST API
        const response = await fetch(`${CASHFREE_API_URL}/${order_id}/payments`, {
            method: "GET",
            headers: {
                "x-api-version": "2023-08-01",
                "x-client-id": process.env.CASHFREE_APP_ID || "",
                "x-client-secret": process.env.CASHFREE_SECRET_KEY || ""
            }
        });

        const payments = await response.json();
        console.log("Cashfree Payment Status:", payments);

        if (!response.ok) {
            throw new Error(payments.message || "Failed to verify payment");
        }

        // Find a successful payment
        const successfulPayment = Array.isArray(payments)
            ? payments.find((p: any) => p.payment_status === 'SUCCESS')
            : null;

        if (successfulPayment) {
            // It is paid. Update Logic.
            await connection.beginTransaction();

            // 1. Update Payment Transaction
            await connection.query('UPDATE payment_transactions SET status = ?, payment_method = ?, gateway_reference_id = ? WHERE order_id = ?',
                ['SUCCESS', successfulPayment.payment_group, successfulPayment.bank_reference, order_id]
            );

            // 2. Get Wallet
            const [wRows]: any = await connection.query('SELECT id, balance FROM wallets WHERE tenant_id = ? FOR UPDATE', [txn.tenant_id]);

            if (wRows.length === 0) {
                throw new Error("Wallet not found for tenant");
            }

            const walletId = wRows[0].id;
            const currentBalance = parseFloat(wRows[0].balance);

            const rechargeAmount = parseFloat(txn.amount);
            const newBalance = currentBalance + rechargeAmount;

            // 3. Update Wallet Balance
            await connection.query('UPDATE wallets SET balance = ? WHERE id = ?', [newBalance, walletId]);

            // 4. Insert Ledger Entry
            await connection.query(`
                INSERT INTO wallet_transactions 
                (wallet_id, tenant_id, txn_type, amount, opening_balance, closing_balance, reference_type, reference_id, description, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                walletId,
                txn.tenant_id,
                'credit',
                rechargeAmount,
                currentBalance,
                newBalance,
                'recharge',
                order_id,
                `Wallet Recharge via Cashfree`,
                'success'
            ]);

            await connection.commit();
            return NextResponse.json({ success: true, status: 'SUCCESS' });

        } else {
            // Check if failed
            const failedPayment = Array.isArray(payments)
                ? payments.find((p: any) => p.payment_status === 'FAILED')
                : null;

            if (failedPayment) {
                await connection.query('UPDATE payment_transactions SET status = ? WHERE order_id = ?', ['FAILED', order_id]);
                return NextResponse.json({ success: false, status: 'FAILED' });
            }

            return NextResponse.json({ success: false, status: 'PENDING' });
        }

    } catch (error: any) {
        if (connection) {
            try { await connection.rollback(); } catch (e) { }
        }
        console.error('Verify Recharge Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    } finally {
        if (connection) connection.release();
    }
}
