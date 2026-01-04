"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { Loader2, ArrowRight, User, MapPin, Plus } from "lucide-react"
import { AddCustomerModal, type Customer } from "./customer/add-customer-modal"

import { ProductAllocator, type Product } from "./product-allocator"
import { BoxDetails, type BoxDetail } from "./box-details"

export default function CreateOrderForm() {
    const { toast } = useToast()
    const [loading, setLoading] = React.useState(false)

    // Form State
    const [orderId, setOrderId] = React.useState("")
    const [selectedProducts, setSelectedProducts] = React.useState<Product[]>([])

    // Options
    const [isFragile, setIsFragile] = React.useState(false)
    const [paymentMode, setPaymentMode] = React.useState("prepaid")
    const [codAmount, setCodAmount] = React.useState("")

    // Customer Details
    const [customerModalOpen, setCustomerModalOpen] = React.useState(false)
    const [customer, setCustomer] = React.useState<Customer>({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        pincode: "",
        country: "India",
        state: "",
        city: "",
        billingSameAsShipping: true
    })

    // Pickup Details
    const [pickupLocation, setPickupLocation] = React.useState("")
    // Mock Pickup Locations mapping to pincodes
    const pickupLocations = [
        { id: "bangalore-warehouse", name: "Bangalore Warehouse", pincode: "560001" },
        { id: "delhi-hub", name: "Delhi Hub", pincode: "110001" },
        { id: "mumbai-branch", name: "Mumbai Branch", pincode: "400001" },
        { id: "fortune-groups", name: "Fortune Groups", pincode: "685588" }
    ]

    // Box Details
    const [boxes, setBoxes] = React.useState<BoxDetail[]>([
        { id: "1", packageType: "cardboard", length: "1", breadth: "1", height: "1", weight: "" }
    ])
    const [selectedMode, setSelectedMode] = React.useState<'surface' | 'express'>('surface')

    // Rates
    const [rates, setRates] = React.useState<{
        express?: { amount: number, etd?: string, tat?: number },
        surface?: { amount: number, etd?: string, tat?: number },
        loading: boolean
    }>({
        loading: false
    })

    const [totalChargeableWeight, setTotalChargeableWeight] = React.useState(0)

    // Derived logic
    const pickupPincode = pickupLocations.find(l => l.id === pickupLocation)?.pincode || ""

    // Calculate Rate Effect
    React.useEffect(() => {
        const calculateRate = async () => {
            // Basic Validation for calculation
            if (!pickupPincode || !customer.pincode || customer.pincode.length < 6) return

            // Calculate standard volumetric weight (simplified aggregator)
            let totalVolWeight = 0
            let totalActualWeight = 0
            let validBoxes = true

            for (const box of boxes) {
                const l = parseFloat(box.length) || 0
                const b = parseFloat(box.breadth) || 0
                const h = parseFloat(box.height) || 0
                const w = parseFloat(box.weight) || 0 // assuming gm

                if (l <= 0 || b <= 0 || h <= 0 || w <= 0) {
                    validBoxes = false
                }

                const volWeightKg = (l * b * h) / 5000
                totalVolWeight += volWeightKg
                totalActualWeight += (w / 1000) // convert gm to kg
            }

            const chargeableWeightKg = Math.max(totalVolWeight, totalActualWeight)
            setTotalChargeableWeight(chargeableWeightKg)

            if (!validBoxes) return

            // API Call
            setRates(prev => ({ ...prev, loading: true }))
            try {
                // Determine chargeable weight in grams for API
                const weightInGrams = Math.ceil(chargeableWeightKg * 1000)

                const fetchRateAndTat = async (mode: 'E' | 'S') => {
                    const priceParams = new URLSearchParams({
                        md: mode,
                        ss: 'Delivered', // Status
                        d_pin: customer.pincode,
                        o_pin: pickupPincode,
                        cgm: weightInGrams.toString(),
                        pt: paymentMode === "cod" ? "COD" : "Pre-paid",
                    })

                    const tatParams = new URLSearchParams({
                        origin_pin: pickupPincode,
                        destination_pin: customer.pincode,
                        mot: mode
                    })

                    const [priceRes, tatRes] = await Promise.all([
                        fetch(`/api/rate-calculator?${priceParams.toString()}`),
                        fetch(`/api/tat?${tatParams.toString()}`)
                    ])

                    let amount = 0
                    if (priceRes.ok) {
                        const data = await priceRes.json()
                        const result = Array.isArray(data) ? data[0] : data
                        amount = result?.total_amount || 0
                    }

                    let etd: string | undefined = undefined
                    let tat: number | undefined = undefined
                    if (tatRes.ok) {
                        try {
                            const data = await tatRes.json()
                            const result = Array.isArray(data) ? data[0] : data

                            // Check for TAT in nested data object first (based on {"data":{"tat":6}})
                            const tatDays = result?.data?.tat ?? result?.tat

                            if (typeof tatDays === 'number') {
                                tat = tatDays
                                if (tatDays <= 0) etd = "Delivery by Today"
                                else if (tatDays === 1) etd = "Delivery in 1 day"
                                else etd = `Delivery in ${tatDays} days`
                            }
                        } catch (e) {
                            console.error("TAT Parse Error", e)
                        }
                    }

                    if (!amount) return null
                    return { amount, etd, tat }
                }

                const [expressRate, surfaceRate] = await Promise.all([
                    fetchRateAndTat('E'),
                    fetchRateAndTat('S')
                ])

                setRates({
                    express: expressRate || undefined,
                    surface: surfaceRate || undefined,
                    loading: false
                })

            } catch (error) {
                console.error("Rate calc error", error)
                setRates(prev => ({ ...prev, loading: false }))
            }
        }

        const debounce = setTimeout(calculateRate, 800)
        return () => clearTimeout(debounce)
    }, [boxes, pickupPincode, customer.pincode, paymentMode])

    const handleCustomerChange = React.useCallback((field: string, value: any) => {
        setCustomer(prev => ({ ...prev, [field]: value }))
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const pickupLoc = pickupLocations.find(l => l.id === pickupLocation)

        // Construct payload(s) - One per box (MPS)
        const payloads = boxes.map(box => ({
            "name": `${customer.firstName} ${customer.lastName}`,
            "order": orderId,
            "phone": [customer.phone], // List as requested
            "add": customer.address,
            "pin": parseInt(customer.pincode),
            "address_type": "home", // Default or add field
            "shipping_mode": selectedMode === 'express' ? 'Express' : 'Surface',
            "city": customer.city,
            "state": customer.state,
            "country": "India", // Default
            "cod_amount": paymentMode === 'cod' ? parseFloat(codAmount || "0") : 0,
            "payment_mode": paymentMode === 'cod' ? "COD" : "Prepaid",
            "products_desc": selectedProducts.map(p => p.name).join(", "),
            "fragile_shipment": isFragile,
            "pickup_location": pickupLoc?.name, // EXACT NAME
            "shipment_length": parseFloat(box.length),
            "shipment_width": parseFloat(box.breadth),
            "shipment_height": parseFloat(box.height),
            "weight": parseFloat(box.weight), // gms
            "quantity": selectedProducts.length.toString(),
            "seller_inv": "", // Optional
            "hsn_code": "" // Optional
        }))

        const shippingCost = selectedMode === 'express'
            ? (rates.express?.amount || 0)
            : (rates.surface?.amount || 0)

        setLoading(true)
        try {
            const res = await fetch('/api/orders/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    shipments: payloads,
                    shipping_amount: shippingCost
                })
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || "Failed to create order")
            }

            toast({
                title: "Order Created Successfully",
                description: `Order ${orderId} has been created.`,
                className: "bg-green-500 text-white"
            })
            // Optional: Redirect or reset form? For now just toast.
        } catch (error: any) {
            console.error("Order Creation Failed", error)
            toast({
                title: "Order Creation Failed",
                description: error.message || "Something went wrong.",
                variant: "destructive"
            })
        } finally {
            setLoading(false)
        }
    }

    const hasCustomerDetails = customer.firstName || customer.lastName

    return (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12">

            {/* LEFT COLUMN */}
            <div className="lg:col-span-7 space-y-6">

                {/* 1. Order Details */}
                <Card>
                    <CardHeader>
                        <CardTitle>Order Details</CardTitle>
                        <CardDescription>Enter basic order reference.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <Label htmlFor="orderId">Order ID</Label>
                            <Input
                                id="orderId"
                                placeholder="e.g. #ORD-2024-001"
                                value={orderId}
                                onChange={(e) => setOrderId(e.target.value)}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* 2. Products */}
                <Card>
                    <CardHeader>
                        <CardTitle>Products</CardTitle>
                        <CardDescription>Select products to ship.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ProductAllocator onProductsChange={setSelectedProducts} />
                    </CardContent>
                </Card>

                {/* 3. Payment & Options */}
                <Card>
                    <CardHeader>
                        <CardTitle>Payment & Options</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">

                        <div className="flex items-center space-x-2 border p-4 rounded-md">
                            <Checkbox
                                id="fragile"
                                checked={isFragile}
                                onCheckedChange={(c) => setIsFragile(c === true)}
                            />
                            <Label htmlFor="fragile" className="cursor-pointer">My package contains fragile items</Label>
                        </div>

                        <div className="space-y-3">
                            <Label>Payment Mode</Label>
                            <Select
                                value={paymentMode}
                                onValueChange={(val) => {
                                    if (val === "cod") {
                                        toast({
                                            title: "Coming Soon",
                                            description: "Cash on Delivery (COD) is currently disabled.",
                                        })
                                        return
                                    }
                                    setPaymentMode(val)
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="prepaid">Prepaid</SelectItem>
                                    <SelectItem value="cod">Cash on Delivery (COD)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {paymentMode === "cod" && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label htmlFor="codAmount">COD Amount (₹)</Label>
                                <Input
                                    id="codAmount"
                                    type="number"
                                    placeholder="0.00"
                                    value={codAmount}
                                    onChange={(e) => setCodAmount(e.target.value)}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-5 space-y-4">

                {/* 4. Customer Details */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div className="space-y-1">
                            <CardTitle>Customer Details</CardTitle>
                            <CardDescription>Pickup and delivery information.</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">

                        <div className="space-y-2">
                            <Label>Pickup Location</Label>
                            <Select value={pickupLocation} onValueChange={setPickupLocation}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Warehouse" />
                                </SelectTrigger>
                                <SelectContent>
                                    {pickupLocations.map(loc => (
                                        <SelectItem key={loc.id} value={loc.id}>{loc.name} ({loc.pincode})</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <Separator className="my-2" />

                        {hasCustomerDetails ? (
                            <div className="rounded-md border p-4 bg-muted/20 space-y-3">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-gray-500" />
                                        <span className="font-medium">{customer.firstName} {customer.lastName}</span>
                                    </div>
                                    <Button variant="ghost" size="sm" onClick={() => setCustomerModalOpen(true)} className="h-6 text-xs text-blue-600 hover:text-blue-700">Edit</Button>
                                </div>
                                <div className="text-sm text-gray-500 ml-6">
                                    <p>{customer.email}</p>
                                    <p>{customer.phone}</p>
                                </div>
                                <div className="flex items-start gap-2 pt-1">
                                    <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                                    <p className="text-sm text-gray-500">
                                        {customer.address}<br />
                                        {customer.city}, {customer.state} - {customer.pincode}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full border-dashed py-8 flex items-center gap-2 text-muted-foreground hover:bg-gray-50 hover:text-black"
                                onClick={() => setCustomerModalOpen(true)}
                            >
                                <Plus className="h-4 w-4" />
                                Add Customer Details
                            </Button>
                        )}

                        <AddCustomerModal
                            customer={customer}
                            onCustomerChange={handleCustomerChange}
                            open={customerModalOpen}
                            onOpenChange={setCustomerModalOpen}
                        />

                    </CardContent>
                </Card>

                {/* 5. Box Details & Rates */}
                <BoxDetails
                    boxes={boxes}
                    onBoxesChange={setBoxes}
                    volumetricWeight={totalChargeableWeight}
                    rates={rates}
                    selectedMode={selectedMode}
                    onModeChange={setSelectedMode}
                />

                <Button
                    size="lg"
                    className="w-full text-lg shadow-lg"
                    type="submit"
                    disabled={
                        !orderId ||
                        selectedProducts.length === 0 ||
                        !hasCustomerDetails ||
                        !pickupLocation ||
                        !customer.pincode ||
                        loading
                    }
                >
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Create Order <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

            </div>
        </form>
    )
}
