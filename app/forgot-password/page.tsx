"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Truck, ArrowLeft } from "lucide-react"

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [step, setStep] = useState<'request' | 'reset'>('request')
    const [email, setEmail] = useState("")
    const [otp, setOtp] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const router = useRouter()

    async function onRequestSubmit(event: React.FormEvent) {
        event.preventDefault()
        setIsLoading(true)
        setError("")
        setMessage("")

        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || "Failed to send OTP")
            }

            setMessage("OTP sent to your email. Please check your inbox.")
            setStep('reset')
        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsLoading(false)
        }
    }

    async function onResetSubmit(event: React.FormEvent) {
        event.preventDefault()
        setIsLoading(true)
        setError("")
        setMessage("")

        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp, newPassword }),
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || "Failed to reset password")
            }

            setMessage("Password reset successfully! Redirecting to login...")
            setTimeout(() => {
                router.push("/login")
            }, 2000)
        } catch (err: any) {
            setError(err.message)
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50/50 px-4 py-12 dark:bg-gray-950">
            <div className="w-full max-w-md space-y-8">
                <div className="flex flex-col items-center justify-center text-center">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1a1f2c]">
                            <Truck className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex flex-col items-start">
                            <span className="text-xl font-bold tracking-tight text-[#1a1f2c]">DELHIVERY</span>
                            <span className="text-sm font-bold tracking-wide text-red-600 -mt-1">ONE</span>
                        </div>
                    </div>
                </div>

                <Card className="border-gray-200 shadow-xl ring-1 ring-gray-900/5">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl font-bold tracking-tight">
                            {step === 'request' ? 'Forgot password?' : 'Reset password'}
                        </CardTitle>
                        <CardDescription>
                            {step === 'request'
                                ? 'Enter your email address to reset your password'
                                : 'Enter the OTP sent to your email and your new password'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {error && (
                            <div className="mb-4 p-3 text-sm text-red-500 bg-red-50 rounded-md border border-red-200">
                                {error}
                            </div>
                        )}
                        {message && (
                            <div className="mb-4 p-3 text-sm text-green-500 bg-green-50 rounded-md border border-green-200">
                                {message}
                            </div>
                        )}

                        {step === 'request' ? (
                            <form onSubmit={onRequestSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="m@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                                <Button className="w-full bg-[#1a1f2c] hover:bg-[#2d3448] text-white" type="submit" disabled={isLoading}>
                                    {isLoading ? "Sending OTP..." : "Send OTP"}
                                </Button>
                            </form>
                        ) : (
                            <form onSubmit={onResetSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="otp">OTP</Label>
                                    <Input
                                        id="otp"
                                        type="text"
                                        placeholder="123456"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="newPassword">New Password</Label>
                                    <Input
                                        id="newPassword"
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                                <Button className="w-full bg-[#1a1f2c] hover:bg-[#2d3448] text-white" type="submit" disabled={isLoading}>
                                    {isLoading ? "Resetting..." : "Reset Password"}
                                </Button>
                                <Button
                                    type="button"
                                    variant="link"
                                    className="w-full"
                                    onClick={() => setStep('request')}
                                    disabled={isLoading}
                                >
                                    Change Email
                                </Button>
                            </form>
                        )}
                    </CardContent>
                    <CardFooter className="flex justify-center border-t p-6">
                        <Link href="/login" className="flex items-center text-sm font-semibold text-gray-500 hover:text-gray-900">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to login
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        </div>
    )
}
