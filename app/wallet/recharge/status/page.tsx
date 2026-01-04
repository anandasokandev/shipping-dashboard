"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { useEffect, useState, Suspense } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2, XCircle, ArrowRight, Loader2 } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"

function RechargeStatusContent() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const orderId = searchParams.get("order_id")

    const [status, setStatus] = useState<'LOADING' | 'SUCCESS' | 'FAILED' | 'PENDING'>('LOADING')
    const [message, setMessage] = useState("Verifying payment status...")

    useEffect(() => {
        if (!orderId) {
            setStatus('FAILED')
            setMessage("Invalid Order ID")
            return
        }

        const verifyPayment = async () => {
            try {
                const res = await fetch('/api/wallet/recharge/verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ order_id: orderId })
                })
                const data = await res.json()

                if (data.success && data.status === 'SUCCESS') {
                    setStatus('SUCCESS')
                    setMessage("Wallet recharge successful! The amount has been credited to your account.")
                } else if (data.status === 'FAILED') {
                    setStatus('FAILED')
                    setMessage("Payment failed. If money was deducted, it will be refunded automatically.")
                } else {
                    // Start polling or just show pending
                    setStatus('PENDING')
                    setMessage("Payment is processing. Please check back later.")
                }
            } catch (error) {
                console.error(error)
                setStatus('FAILED')
                setMessage("Failed to verify payment status.")
            }
        }

        verifyPayment()
    }, [orderId])

    return (
        <Card className="max-w-md mx-auto mt-12 bg-[#1a1f2c] text-white border-0 shadow-xl">
            <CardHeader className="text-center pb-2">
                <div className="flex justify-center mb-4">
                    {status === 'LOADING' && <Loader2 className="h-16 w-16 animate-spin text-blue-400" />}
                    {status === 'SUCCESS' && <CheckCircle2 className="h-20 w-20 text-green-500" />}
                    {status === 'FAILED' && <XCircle className="h-20 w-20 text-red-500" />}
                    {status === 'PENDING' && <Loader2 className="h-20 w-20 text-yellow-500 animate-spin" />}
                </div>
                <CardTitle className="text-2xl">
                    {status === 'LOADING' && "Verifying Payment"}
                    {status === 'SUCCESS' && "Recharge Successful"}
                    {status === 'FAILED' && "Recharge Failed"}
                    {status === 'PENDING' && "Payment Processing"}
                </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6">
                <p className="text-gray-300">
                    {message}
                    {status === 'SUCCESS' && orderId && <span className="block mt-2 text-sm text-gray-500">Ref: {orderId}</span>}
                </p>

                <div className="flex justify-center gap-4">
                    <Button
                        variant="default"
                        className="w-full bg-white text-black hover:bg-gray-100 font-bold"
                        onClick={() => router.push('/wallet')}
                    >
                        Back to Wallet <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

export default function RechargeStatusPage() {
    return (
        <DashboardLayout>
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
                <Suspense fallback={<div className="text-white">Loading...</div>}>
                    <RechargeStatusContent />
                </Suspense>
            </div>
        </DashboardLayout>
    )
}
