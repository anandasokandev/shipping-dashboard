"use client"

import { Switch } from "@/components/ui/switch"

import { Input } from "@/components/ui/input"

import type React from "react"

import { useState } from "react"
import { FormModal } from "@/components/ui/form-modal"
import { FormFieldWrapper } from "@/components/ui/form-field-wrapper"
import { useToast } from "@/hooks/use-toast"

interface AddLocationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddLocationModal({ open, onOpenChange }: AddLocationModalProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [isDefault, setIsDefault] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Location Added",
      description: "Your pickup location has been successfully added.",
    })

    setLoading(false)
    onOpenChange(false)
  }

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title="Add Pickup Location"
      description="Enter the details of your new pickup location."
      onSubmit={handleSubmit}
      submitLabel="Add Location"
      isSubmitting={loading}
      maxWidth="lg"
    >
      <FormFieldWrapper label="Location Name" htmlFor="locationName" required>
        <Input id="locationName" placeholder="e.g., Mumbai Warehouse" required />
      </FormFieldWrapper>

      <FormFieldWrapper label="Address" htmlFor="address" required>
        <Input id="address" placeholder="Street address" required />
      </FormFieldWrapper>

      <div className="grid gap-4 md:grid-cols-2">
        <FormFieldWrapper label="City" htmlFor="city" required>
          <Input id="city" required />
        </FormFieldWrapper>
        <FormFieldWrapper label="State" htmlFor="state" required>
          <Input id="state" required />
        </FormFieldWrapper>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <FormFieldWrapper label="Pincode" htmlFor="pincode" required>
          <Input id="pincode" required />
        </FormFieldWrapper>
        <FormFieldWrapper label="Phone Number" htmlFor="phone" required>
          <Input id="phone" type="tel" required />
        </FormFieldWrapper>
      </div>

      <div className="flex items-center space-x-2">
        <FormFieldWrapper label="Set as default pickup location" htmlFor="default">
          <FormFieldWrapper.Content>
            <Switch id="default" checked={isDefault} onCheckedChange={setIsDefault} />
          </FormFieldWrapper.Content>
        </FormFieldWrapper>
      </div>
    </FormModal>
  )
}
