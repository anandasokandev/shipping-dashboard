"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Wallet, Plus, TrendingUp } from "lucide-react"
import { RechargeModal } from "./recharge-modal"
import { useState, useEffect } from "react"

export function WalletBalance() {
  const [open, setOpen] = useState(false)
  const [balance, setBalance] = useState<number>(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const res = await fetch('/api/auth/me')
        const data = await res.json()
        if (data.success && data.user?.wallet) {
          setBalance(parseFloat(data.user.wallet.balance))
        }
      } catch (error) {
        console.error("Failed to fetch balance", error)
      } finally {
        setLoading(false)
      }
    }
    fetchBalance()
  }, [])

  return (
    <>
      <Card className="bg-[#1a1f2c] text-white border-0 shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <Wallet className="h-32 w-32" />
        </div>
        <CardContent className="p-6 relative z-10">
          <div className="flex flex-col gap-6">
            <div className="space-y-1">
              <span className="text-sm font-medium text-gray-300 uppercase tracking-wider">Available Balance</span>
              <p className="text-4xl font-bold tracking-tight">
                {loading ? "..." : `₹${balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
              </p>
              <div className="flex items-center gap-2 text-sm text-green-400">
                <TrendingUp className="h-4 w-4" />
                <span>Available for immediate use</span>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full bg-white text-black hover:bg-gray-100 font-bold"
              onClick={() => setOpen(true)}
            >
              <Plus className="mr-2 h-5 w-5" />
              Add Money
            </Button>
          </div>
        </CardContent>
      </Card>
      <RechargeModal open={open} onOpenChange={setOpen} currentBalance={balance} />
    </>
  )
}
