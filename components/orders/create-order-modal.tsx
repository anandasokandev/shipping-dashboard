"use client"

import type React from "react"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { FormModal } from "@/components/ui/form-modal"
import { FormFieldWrapper } from "@/components/ui/form-field-wrapper"

interface CreateOrderModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateOrderModal({ open, onOpenChange }: CreateOrderModalProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [isCOD, setIsCOD] = useState(false)
  const [formData, setFormData] = useState({
    customerName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    pickupLocation: "",
    weight: "",
    length: "",
    width: "",
    height: "",
    codAmount: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Order Created",
      description: "Your order has been successfully created.",
    })

    setLoading(false)
    onOpenChange(false)
  }

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title="Create New Order"
      description="Enter the order details to create a new shipment."
      onSubmit={handleSubmit}
      submitLabel="Create Order"
      isSubmitting={loading}
      maxWidth="2xl"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="font-semibold">Customer Details</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <FormFieldWrapper label="Customer Name" htmlFor="customerName" required>
              <Input
                id="customerName"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                required
              />
            </FormFieldWrapper>
            <FormFieldWrapper label="Phone Number" htmlFor="phone" required>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </FormFieldWrapper>
            <div className="md:col-span-2">
              <FormFieldWrapper label="Email" htmlFor="email">
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </FormFieldWrapper>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-semibold">Delivery Address</h3>
          <div className="grid gap-4">
            <FormFieldWrapper label="Address" htmlFor="address" required>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
              />
            </FormFieldWrapper>
            <div className="grid gap-4 md:grid-cols-3">
              <FormFieldWrapper label="City" htmlFor="city" required>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                />
              </FormFieldWrapper>
              <FormFieldWrapper label="State" htmlFor="state" required>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  required
                />
              </FormFieldWrapper>
              <FormFieldWrapper label="Pincode" htmlFor="pincode" required>
                <Input
                  id="pincode"
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  required
                />
              </FormFieldWrapper>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-semibold">Shipment Details</h3>
          <div className="grid gap-4">
            <FormFieldWrapper label="Pickup Location" htmlFor="pickupLocation" required>
              <Select
                value={formData.pickupLocation}
                onValueChange={(value) => setFormData({ ...formData, pickupLocation: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select pickup location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="loc1">Mumbai Warehouse - 400001</SelectItem>
                  <SelectItem value="loc2">Delhi Store - 110001</SelectItem>
                  <SelectItem value="loc3">Bangalore Office - 560001</SelectItem>
                </SelectContent>
              </Select>
            </FormFieldWrapper>

            <div className="grid gap-4 md:grid-cols-4">
              <FormFieldWrapper label="Weight (kg)" htmlFor="weight" required>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  required
                />
              </FormFieldWrapper>
              <FormFieldWrapper label="Length (cm)" htmlFor="length">
                <Input
                  id="length"
                  type="number"
                  value={formData.length}
                  onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                />
              </FormFieldWrapper>
              <FormFieldWrapper label="Width (cm)" htmlFor="width">
                <Input
                  id="width"
                  type="number"
                  value={formData.width}
                  onChange={(e) => setFormData({ ...formData, width: e.target.value })}
                />
              </FormFieldWrapper>
              <FormFieldWrapper label="Height (cm)" htmlFor="height">
                <Input
                  id="height"
                  type="number"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                />
              </FormFieldWrapper>
            </div>

            <div className="flex items-center space-x-2">
              <Switch id="cod" checked={isCOD} onCheckedChange={setIsCOD} />
              <Label htmlFor="cod">Cash on Delivery (COD)</Label>
            </div>

            {isCOD && (
              <FormFieldWrapper label="COD Amount (₹)" htmlFor="codAmount" required>
                <Input
                  id="codAmount"
                  type="number"
                  value={formData.codAmount}
                  onChange={(e) => setFormData({ ...formData, codAmount: e.target.value })}
                  required={isCOD}
                />
              </FormFieldWrapper>
            )}
          </div>
        </div>

        {formData.pincode && formData.weight && (
          <Card className="border-accent/50 bg-accent/5">
            <CardContent className="p-4">
              <div className="space-y-2">
                <h4 className="font-semibold">Estimated Shipping Cost</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-accent-foreground">₹145.00</span>
                  <span className="text-sm text-muted-foreground">+ ₹18.00 GST</span>
                </div>
                <p className="text-sm text-muted-foreground">Expected delivery: 3-5 business days</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </FormModal>
  )
}
