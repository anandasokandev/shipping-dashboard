"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { CreditCard, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

interface RechargeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentBalance?: number
}

declare global {
  interface Window {
    Cashfree: any;
  }
}

export function RechargeModal({ open, onOpenChange, currentBalance = 0 }: RechargeModalProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [amount, setAmount] = useState("")
  const [phone, setPhone] = useState("")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Load Cashfree SDK
    const script = document.createElement("script")
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js"
    script.onload = () => {
      console.log("Cashfree SDK loaded")
    }
    document.body.appendChild(script)
    return () => {
      document.body.removeChild(script)
    }
  }, [])

  if (!mounted) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (Number(amount) < 1) { // Changed to 1 for testing simplicity, or keep 250
      toast({
        variant: "destructive",
        title: "Invalid Amount",
        description: "Minimum recharge amount is 1",
      })
      return
    }

    setLoading(true)

    try {
      // 1. Create Session
      const res = await fetch('/api/wallet/recharge/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(amount), phone })
      })

      const text = await res.text()
      let data
      try {
        data = JSON.parse(text)
      } catch (e) {
        throw new Error("Invalid Server Response: " + text.substring(0, 100))
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to initiate recharge")
      }

      const { payment_session_id } = data

      // 2. Open Cashfree
      if (!window.Cashfree) {
        throw new Error("Cashfree SDK not loaded")
      }

      const cashfree = new window.Cashfree({
        mode: "production"
      })

      await cashfree.checkout({
        paymentSessionId: payment_session_id,
        returnUrl: `${window.location.origin}/wallet/recharge/status?order_id=${data.order_id}`
      })

      // The user will be redirected, so we don't strictly need to close modal immediately or handle success here 
      // unless we use popup mode. Redirect is safer for handling return status.

    } catch (error: any) {
      console.error(error)
      toast({
        variant: "destructive",
        title: "Recharge Failed",
        description: error.message || "Something went wrong",
      })
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Recharge Wallet</DialogTitle>
            <DialogDescription>
              Add funds to your wallet instantly. Current Balance: <span className="font-semibold text-foreground">₹{currentBalance.toFixed(2)}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount (₹)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="Enter amount (e.g. 500)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                required
              />
              <p className="text-xs text-muted-foreground">Minimum recharge amount is ₹1</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required // Made required?
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full bg-[#1a1f2c] hover:bg-[#2d3448]" disabled={loading}>
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="mr-2 h-4 w-4" />
              )}
              {loading ? "Processing..." : "Proceed to Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
