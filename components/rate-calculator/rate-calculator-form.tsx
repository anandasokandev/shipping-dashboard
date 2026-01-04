
"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plane, Truck, Calculator, Loader2, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface RateResult {
  total_amount: number
  charge_B?: number
  charge_tax?: number
  charge_dph?: number
  [key: string]: any
}

interface RateType {
  express: RateResult | null
  surface: RateResult | null
  loading: boolean
  loaded: boolean
}

export function RateCalculatorForm() {
  const { toast } = useToast()
  const [showResult, setShowResult] = useState(false)
  const [globalLoading, setGlobalLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    pickupPincode: "",
    deliveryPincode: "",
    packageType: "plastic",
    weight: "",
    length: "",
    breadth: "",
    height: "",
    paymentMode: "prepaid",
    codAmount: "",
  })

  // State for different shipment statuses (Forward, RTO, Reverse)
  const [rates, setRates] = useState<{
    forward: RateType
    rto: RateType
    reverse: RateType
  }>({
    forward: { express: null, surface: null, loading: false, loaded: false },
    rto: { express: null, surface: null, loading: false, loaded: false },
    reverse: { express: null, surface: null, loading: false, loaded: false },
  })

  const [volumetricWeight, setVolumetricWeight] = useState<number | null>(null)

  const calculateVolumetricWeight = () => {
    const { length, breadth, height } = formData
    if (length && breadth && height) {
      const volWeight = (Number(length) * Number(breadth) * Number(height)) / 5000
      setVolumetricWeight(volWeight)
      return volWeight
    }
    return 0
  }

  const fetchRatesForStatus = async (status: string, mode: 'forward' | 'rto' | 'reverse') => {
    // Determine chargeable weight
    const volWeight = calculateVolumetricWeight() || 0
    const actualWeight = Number(formData.weight) || 0
    const chargeableWeightKg = Math.max(actualWeight, volWeight)
    const chargeableWeightGrams = Math.ceil(chargeableWeightKg * 1000)

    if (chargeableWeightGrams <= 0) return

    setRates(prev => ({
      ...prev,
      [mode]: { ...prev[mode], loading: true }
    }))

    const fetchSingle = async (md: 'E' | 'S') => {
      const params = new URLSearchParams({
        md,
        ss: status,
        d_pin: formData.deliveryPincode,
        o_pin: formData.pickupPincode,
        cgm: chargeableWeightGrams.toString(),
        pt: formData.paymentMode === "cod" ? "COD" : "Pre-paid",
      })

      const response = await fetch(`/api/rate-calculator?${params.toString()}`)
      if (!response.ok) throw new Error("Failed to fetch rates")
      const data = await response.json()
      return Array.isArray(data) ? data[0] : data
    }

    try {
      const [expressData, surfaceData] = await Promise.allSettled([
        fetchSingle('E'),
        fetchSingle('S')
      ])

      setRates(prev => ({
        ...prev,
        [mode]: {
          express: expressData.status === 'fulfilled' ? expressData.value : null,
          surface: surfaceData.status === 'fulfilled' ? surfaceData.value : null,
          loading: false,
          loaded: true
        }
      }))
    } catch (err) {
      console.error(err)
      setError("Failed to fetch rates for " + mode)
      setRates(prev => ({ ...prev, [mode]: { ...prev[mode], loading: false } }))
    }
  }

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault()
    setGlobalLoading(true)
    setError(null)
    setShowResult(false)

    // Reset rates
    setRates({
      forward: { express: null, surface: null, loading: false, loaded: false },
      rto: { express: null, surface: null, loading: false, loaded: false },
      reverse: { express: null, surface: null, loading: false, loaded: false },
    })

    const volWeight = calculateVolumetricWeight() || 0
    const actualWeight = Number(formData.weight) || 0

    if (Math.max(actualWeight, volWeight) <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid Weight",
        description: "Please enter valid weight dimensions"
      })
      setGlobalLoading(false)
      return
    }

    // Initial fetch for Forward ('Delivered')
    await fetchRatesForStatus('Delivered', 'forward')

    setGlobalLoading(false)
    setShowResult(true)
  }

  const handleTabChange = (value: string) => {
    if (value === 'rto' && !rates.rto.loaded && !rates.rto.loading) {
      fetchRatesForStatus('RTO', 'rto')
    } else if (value === 'reverse' && !rates.reverse.loaded && !rates.reverse.loading) {
      fetchRatesForStatus('DTO', 'reverse')
    }
  }

  const renderRateCards = (rateData: RateType) => {
    if (rateData.loading) {
      return (
        <div className="flex justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      )
    }

    const { express, surface } = rateData

    return (
      <div className="space-y-4">
        {express && express.total_amount ? (
          <div className="bg-blue-50/30 border border-blue-100 rounded-xl p-6 relative overflow-hidden">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-lg text-gray-900">Express</h3>
              <Plane className="h-8 w-8 text-gray-400 stroke-1" />
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-4">
              ₹{express.total_amount}
            </div>
            <div className="text-xs text-gray-500 border-t border-gray-200/50 pt-3">
              Total Amount includes shipping and taxes.
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-6 text-center text-gray-400 text-sm">
            Express rates unavailable for this route
          </div>
        )}

        {surface && surface.total_amount ? (
          <div className="bg-gray-50/30 border border-gray-100 rounded-xl p-6 relative overflow-hidden">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-lg text-gray-900">Surface</h3>
              <Truck className="h-8 w-8 text-gray-400 stroke-1" />
            </div>
            <div className="text-4xl font-bold text-gray-900 mb-4">
              ₹{surface.total_amount}
            </div>
            <div className="text-xs text-gray-500 border-t border-gray-200/50 pt-3">
              Total Amount includes shipping and taxes.
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-6 text-center text-gray-400 text-sm">
            Surface rates unavailable for this route
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Left: Input Form */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleCalculate} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pickupPincode">Pickup Pincode</Label>
                <Input
                  id="pickupPincode"
                  placeholder="e.g. 110001"
                  value={formData.pickupPincode}
                  onChange={(e) => setFormData({ ...formData, pickupPincode: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryPincode">Delivery Pincode</Label>
                <Input
                  id="deliveryPincode"
                  placeholder="e.g. 400001"
                  value={formData.deliveryPincode}
                  onChange={(e) => setFormData({ ...formData, deliveryPincode: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Package Type</Label>
              <RadioGroup
                defaultValue="plastic"
                value={formData.packageType}
                onValueChange={(val) => setFormData({ ...formData, packageType: val })}
                className="flex items-center gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="plastic" id="plastic" />
                  <Label htmlFor="plastic" className="font-normal">Plastic Cover / Flyer</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="box" id="box" />
                  <Label htmlFor="box" className="font-normal">Cardboard Box</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="weight">Actual Package Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                step="0.01"
                placeholder="0.0"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Package Dimensions (cm)</Label>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="length" className="text-xs text-muted-foreground">Length</Label>
                  <Input
                    id="length"
                    type="number"
                    placeholder="L"
                    value={formData.length}
                    onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="breadth" className="text-xs text-muted-foreground">Breadth</Label>
                  <Input
                    id="breadth"
                    type="number"
                    placeholder="B"
                    value={formData.breadth}
                    onChange={(e) => setFormData({ ...formData, breadth: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="height" className="text-xs text-muted-foreground">Height</Label>
                  <Input
                    id="height"
                    type="number"
                    placeholder="H"
                    value={formData.height}
                    onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                    required
                  />
                </div>
              </div>
              {volumetricWeight !== null && (
                <p className="text-xs text-muted-foreground mt-1">
                  Volumetric Weight: <span className="font-medium text-foreground">{(volumetricWeight * 1000).toFixed(2)} g</span> ({volumetricWeight.toFixed(3)} kg)
                </p>
              )}
            </div>

            <div className="space-y-3">
              <Label>Payment Mode</Label>
              <RadioGroup
                defaultValue="prepaid"
                value={formData.paymentMode}
                onValueChange={(val) => setFormData({ ...formData, paymentMode: val })}
                className="flex items-center gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="prepaid" id="prepaid" />
                  <Label htmlFor="prepaid" className="font-normal">Prepaid</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cod" id="cod" />
                  <Label htmlFor="cod" className="font-normal">Cash on Delivery (COD)</Label>
                </div>
              </RadioGroup>
            </div>

            {formData.paymentMode === 'cod' && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                <Label htmlFor="codAmount">Amount to Collect (₹)</Label>
                <Input
                  id="codAmount"
                  type="number"
                  placeholder="Enter amount"
                  value={formData.codAmount}
                  onChange={(e) => setFormData({ ...formData, codAmount: e.target.value })}
                  required
                />
              </div>
            )}

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={globalLoading}>
              {globalLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Calculator className="mr-2 h-4 w-4" />
              )}
              {globalLoading ? "Calculating..." : "Calculate Rate"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Right: Results */}
      <div className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {showResult && !globalLoading && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1">
            <Tabs defaultValue="forward" className="w-full" onValueChange={handleTabChange}>
              <div className="px-4 pt-4 pb-2">
                <TabsList className="grid w-full grid-cols-3 bg-gray-50/50 p-1">
                  <TabsTrigger value="forward" className="data-[state=active]:bg-white data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-md">Forward</TabsTrigger>
                  <TabsTrigger value="rto" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600 data-[state=active]:shadow-none rounded-md">RTO</TabsTrigger>
                  <TabsTrigger value="reverse" className="data-[state=active]:bg-white data-[state=active]:text-foreground data-[state=active]:shadow-sm rounded-md">Reverse</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="forward" className="p-4 mt-0">
                {renderRateCards(rates.forward)}
              </TabsContent>
              <TabsContent value="rto" className="p-4 mt-0">
                {renderRateCards(rates.rto)}
              </TabsContent>
              <TabsContent value="reverse" className="p-4 mt-0">
                {renderRateCards(rates.reverse)}
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  )
}
