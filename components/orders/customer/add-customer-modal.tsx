"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { UserPlus, Loader2 } from "lucide-react"

export interface Customer {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    pincode: string
    country: string
    state: string
    city: string
    billingSameAsShipping: boolean
}

interface AddCustomerModalProps {
    customer: Customer
    onCustomerChange: (field: string, value: any) => void
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function AddCustomerModal({ customer, onCustomerChange, open, onOpenChange }: AddCustomerModalProps) {
    const [isLoadingPincode, setIsLoadingPincode] = React.useState(false)

    React.useEffect(() => {
        const fetchPincodeDetails = async () => {
            const pin = customer.pincode
            if (pin && pin.length === 6) {
                setIsLoadingPincode(true)
                try {
                    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`)
                    const data = await res.json()

                    if (Array.isArray(data) && data[0].Status === "Success" && data[0].PostOffice?.length > 0) {
                        const postOffices = data[0].PostOffice
                        let selectedPO = postOffices[0]

                        // Try to find a Sub Post Office specifically as requested
                        const subPostOffice = postOffices.find((po: any) => po.BranchType === "Sub Post Office")
                        if (subPostOffice) {
                            selectedPO = subPostOffice
                        }

                        onCustomerChange('state', selectedPO.State)
                        onCustomerChange('city', selectedPO.Name)
                    }
                } catch (error) {
                    console.error("Failed to fetch pincode details", error)
                } finally {
                    setIsLoadingPincode(false)
                }
            }
        }

        const debounce = setTimeout(fetchPincodeDetails, 500)
        return () => clearTimeout(debounce)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [customer.pincode])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[550px]">
                <DialogHeader>
                    <DialogTitle>Add Customer Details</DialogTitle>
                    <DialogDescription>
                        Enter the shipping and contact information for the customer.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input id="firstName" placeholder="John" value={customer.firstName} onChange={(e) => onCustomerChange('firstName', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input id="lastName" placeholder="Doe" value={customer.lastName} onChange={(e) => onCustomerChange('lastName', e.target.value)} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="john@example.com" value={customer.email} onChange={(e) => onCustomerChange('email', e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Contact Number</Label>
                        <Input id="phone" placeholder="+91 9876543210" value={customer.phone} onChange={(e) => onCustomerChange('phone', e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <Textarea id="address" placeholder="Flat No, Street, Landmark" value={customer.address} onChange={(e) => onCustomerChange('address', e.target.value)} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 relative">
                            <Label htmlFor="pincode">Pincode</Label>
                            <div className="relative">
                                <Input
                                    id="pincode"
                                    placeholder="110001"
                                    value={customer.pincode}
                                    onChange={(e) => onCustomerChange('pincode', e.target.value)}
                                    maxLength={6}
                                />
                                {isLoadingPincode && (
                                    <div className="absolute right-3 top-2.5">
                                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="country">Country</Label>
                            <Input id="country" value="India" disabled className="bg-muted" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="state">State</Label>
                            <Input id="state" placeholder="" value={customer.state} onChange={(e) => onCustomerChange('state', e.target.value)} disabled className="bg-muted" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="city">City</Label>
                            <Input id="city" placeholder="" value={customer.city} onChange={(e) => onCustomerChange('city', e.target.value)} disabled className="bg-muted" />
                        </div>
                    </div>

                    <div className="flex items-center space-x-2 pt-2">
                        <Checkbox
                            id="billing"
                            checked={customer.billingSameAsShipping}
                            onCheckedChange={(c) => onCustomerChange('billingSameAsShipping', c === true)}
                        />
                        <Label htmlFor="billing" className="text-sm cursor-pointer text-muted-foreground">Billing address is same as above address</Label>
                    </div>
                </div>

                <DialogFooter>
                    <Button type="button" onClick={() => onOpenChange(false)}>Apply Details</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
