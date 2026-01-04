"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Search, CheckCircle2, Clock, Banknote } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export function PincodeServiceabilityForm() {
  const [pincode, setPincode] = useState("")
  const [showResult, setShowResult] = useState(false)

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault()
    setShowResult(true)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleCheck} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="pincode">Enter Pincode</Label>
              <Input
                id="pincode"
                placeholder="e.g., 400001"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                maxLength={6}
                required
              />
              <p className="text-xs text-muted-foreground">Enter a 6-digit pincode to check serviceability</p>
            </div>

            <Button type="submit" className="w-full">
              <Search className="mr-2 h-4 w-4" />
              Check Serviceability
            </Button>
          </form>
        </CardContent>
      </Card>

      {showResult && (
        <div className="space-y-6">
          <Card className="border-green-500/50 bg-green-500/5">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                  <div>
                    <h3 className="text-lg font-semibold">Serviceable</h3>
                    <p className="text-sm text-muted-foreground">Pincode {pincode} is available for delivery</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <h3 className="font-semibold">Service Details</h3>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-600" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">Delivery Available</p>
                        <Badge className="bg-green-500 text-white">Active</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Standard and express delivery supported</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
                    <Banknote className="mt-0.5 h-5 w-5 text-green-600" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">COD Available</p>
                        <Badge className="bg-green-500 text-white">Yes</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Cash on delivery option enabled</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
                    <Clock className="mt-0.5 h-5 w-5 text-blue-600" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">Estimated Delivery</p>
                        <Badge variant="secondary">3-5 Days</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Standard delivery timeline</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-card p-4">
                  <h4 className="mb-2 text-sm font-semibold">Location Information</h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>City: Mumbai</p>
                    <p>State: Maharashtra</p>
                    <p>Region: Western India</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
