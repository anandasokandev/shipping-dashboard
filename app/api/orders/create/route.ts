import { NextResponse } from "next/server"
import { cookies } from 'next/headers'
import { jwtVerify } from 'jose'
import pool from '@/lib/db'

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key-change-it')

export async function POST(request: Request) {
    let connection;
    try {
        const session = (await cookies()).get('session')?.value
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { payload: jwtPayload } = await jwtVerify(session, JWT_SECRET)
        const userId = jwtPayload.sub

        const body = await request.json()
        const { shipments, shipping_amount } = body

        if (!Array.isArray(shipments) || shipments.length === 0) {
            return NextResponse.json({ error: "Invalid payload: Expected array of shipments" }, { status: 400 })
        }

        const orderId = shipments[0].order
        const amountToDeduct = parseFloat(shipping_amount)

        if (isNaN(amountToDeduct) || amountToDeduct <= 0) {
            // Fallback if no shipping amount provided or invalid (should not happen with updated frontend)
            // We could proceed if we assume 0 cost, but requirement implies deduction.
            // If frontend sends 0 (e.g. free shipping), we skip deduction?
            // But let's assume valid amount needed.
            // For now, if 0, we just authorize.
        }

        connection = await pool.getConnection()
        await connection.beginTransaction()

        // 1. Get Wallet & Lock
        const [rows]: any = await connection.query(`
            SELECT w.id, w.balance, w.tenant_id 
            FROM users u 
            JOIN wallets w ON u.tenant_id = w.tenant_id 
            WHERE u.id = ? 
            FOR UPDATE
        `, [userId])

        if (rows.length === 0) {
            await connection.rollback()
            return NextResponse.json({ error: 'Wallet not found' }, { status: 404 })
        }

        const wallet = rows[0]
        const currentBalance = parseFloat(wallet.balance)

        // 2. Validate Balance
        if (currentBalance < 100) {
            await connection.rollback()
            return NextResponse.json({
                error: 'A minimum of ₹100 is required to ship an order.'
            }, { status: 400 })
        }

        if (amountToDeduct > 0 && currentBalance < amountToDeduct) {
            await connection.rollback()
            return NextResponse.json({
                error: `Insufficient wallet balance. Required: ₹${amountToDeduct}, Available: ₹${currentBalance}`
            }, { status: 400 })
        }

        // 3. Deduct Balance (Reserve)
        if (amountToDeduct > 0) {
            const newBalance = currentBalance - amountToDeduct

            await connection.query('UPDATE wallets SET balance = ? WHERE id = ?', [newBalance, wallet.id])

            await connection.query(`
                INSERT INTO wallet_transactions 
                (wallet_id, tenant_id, txn_type, amount, opening_balance, closing_balance, reference_type, reference_id, description, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                wallet.id,
                wallet.tenant_id,
                'debit',
                amountToDeduct,
                currentBalance,
                newBalance,
                'shipment',
                orderId,
                `Shipment Deduction for Order #${orderId}`,
                'success'
            ])
        }

        await connection.commit()
        // Connection released in finally block or after logic
        // But we need to keep 'connection' released from transaction state.

        // 4. Call Delhivery API
        // NOTE: If this fails, we must REFUND the user.

        try {
            // Construct Delhivery Payload
            const pickupLocationName = shipments[0].pickup_location
            const delhiveryPayload = {
                shipments: shipments,
                pickup_location: {
                    name: pickupLocationName
                }
            }

            const apiUrl = "https://track.delhivery.com/api/cmu/create.json"

            let token = process.env.DELHIVERY_API_TOKEN || ""
            if (!token.startsWith("Token ")) {
                token = `Token ${token}`
            }

            const params = new URLSearchParams()
            params.append("format", "json")
            params.append("data", JSON.stringify(delhiveryPayload))

            const response = await fetch(apiUrl, {
                method: "POST",
                headers: { "Authorization": token },
                body: params
            })

            const responseData = await response.json()

            if (!response.ok || !responseData.success) {
                // Delhivery Failed. Revert Transaction.
                throw new Error(responseData.error || (Array.isArray(responseData.packages) && responseData.packages[0]?.remarks ? responseData.packages[0].remarks.toString() : "Delhivery API Error"))
            }

            // Success
            return NextResponse.json(responseData)

        } catch (apiError: any) {
            console.error("Delhivery/Downstream Error:", apiError)

            // Revert/Refund Logic
            if (amountToDeduct > 0) {
                // We need a NEW transaction
                await connection.beginTransaction()

                // Lock again
                const [wRows]: any = await connection.query('SELECT balance FROM wallets WHERE id = ? FOR UPDATE', [wallet.id])
                const refundBalanceObj = wRows[0]
                const balBeforeRefund = parseFloat(refundBalanceObj.balance)
                const balAfterRefund = balBeforeRefund + amountToDeduct

                await connection.query('UPDATE wallets SET balance = ? WHERE id = ?', [balAfterRefund, wallet.id])

                await connection.query(`
                    INSERT INTO wallet_transactions 
                    (wallet_id, tenant_id, txn_type, amount, opening_balance, closing_balance, reference_type, reference_id, description, status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                 `, [
                    wallet.id,
                    wallet.tenant_id,
                    'credit',
                    amountToDeduct,
                    balBeforeRefund,
                    balAfterRefund,
                    'refund',
                    orderId,
                    `Refund: Failed Shipment for Order #${orderId}`,
                    'success'
                ])

                await connection.commit()
            }

            return NextResponse.json({
                error: apiError.message || "Failed to create shipment with carrier",
                details: apiError.stack
            }, { status: 400 })
        }

    } catch (error) {
        if (connection) {
            try { await connection.rollback() } catch (e) { }
        }
        console.error("Create Order Error:", error)
        return NextResponse.json({
            error: "Internal Server Error",
            details: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 })
    } finally {
        if (connection) connection.release()
    }
}
