"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Plus, Tag, Save } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"

interface ProductFormData {
    id?: string
    itemName: string
    sku: string
    category: string
    price: string
    isActive?: boolean
}

interface ProductDetailsFormProps {
    onAddProduct?: (product: ProductFormData) => void
    onSuccess?: () => void
    loading?: boolean
    initialData?: ProductFormData
    isEdit?: boolean
}

export function ProductDetailsForm({ onAddProduct, onSuccess, loading = false, initialData, isEdit = false }: ProductDetailsFormProps) {
    const { toast } = useToast()
    const [formData, setFormData] = useState<ProductFormData>(() => {
        if (initialData) {
            return {
                itemName: initialData.itemName || "",
                sku: initialData.sku || "",
                category: initialData.category || "",
                price: initialData.price || "",
                id: initialData.id,
                isActive: initialData.isActive !== undefined ? initialData.isActive : true
            }
        }
        return {
            itemName: "",
            sku: "",
            category: "",
            price: "",
            isActive: true
        }
    })



    // Mock Categories
    const categories = [
        { label: "Electronics", value: "electronics" },
        { label: "Clothing", value: "clothing" },
        { label: "Home & Garden", value: "home_garden" },
        { label: "Books", value: "books" },
        { label: "Health & Beauty", value: "health_beauty" },
        { label: "Toys", value: "toys" },
        { label: "Others", value: "others" },
    ]

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Basic validation
        if (!formData.itemName || !formData.sku || !formData.category || !formData.price) {
            toast({
                title: "Missing Information",
                description: "Please fill in all the required fields.",
                variant: "destructive",
            })
            return
        }

        if (onAddProduct) {
            onAddProduct(formData)
            return
        }

        try {
            const url = isEdit && initialData?.id ? `/api/products/${initialData.id}` : '/api/products'
            const method = isEdit ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    item_name: formData.itemName,
                    sku_code: formData.sku,
                    category: formData.category,
                    price: parseFloat(formData.price),
                    is_active: formData.isActive
                })
            });

            const data = await res.json();

            if (res.ok) {
                toast({
                    title: isEdit ? "Product Updated" : "Product Added",
                    description: `${formData.itemName} has been ${isEdit ? 'updated' : 'added'} successfully.`,
                })

                if (!isEdit) {
                    // Reset form only on add
                    setFormData({
                        itemName: "",
                        sku: "",
                        category: "",
                        price: "",
                        isActive: true
                    })
                }

                if (onSuccess) {
                    onSuccess()
                }
            } else {
                toast({
                    title: "Error",
                    description: data.error || `Failed to ${isEdit ? 'update' : 'add'} product.`,
                    variant: "destructive",
                })
            }

        } catch (error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Something went wrong.",
                variant: "destructive",
            })
        }
    }

    const FormContent = (
        <form onSubmit={handleSubmit} className="space-y-4">

            {isEdit && (
                <div className="flex items-center space-x-2 border p-3 rounded-md bg-muted/20">
                    <Switch
                        id="isActive"
                        checked={formData.isActive}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                    />
                    <Label htmlFor="isActive" className="font-medium cursor-pointer">
                        {formData.isActive ? "Active Product" : "Inactive Product"}
                    </Label>
                </div>
            )}

            {/* Item Name */}
            <div className="space-y-2">
                <Label htmlFor="itemName">Item Name <span className="text-red-500">*</span></Label>
                <Input
                    id="itemName"
                    placeholder="e.g. Wireless Headphones"
                    value={formData.itemName}
                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                />
            </div>

            {/* SKU Code & Category */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="sku">SKU Code <span className="text-red-500">*</span></Label>
                    <Input
                        id="sku"
                        placeholder="e.g. WH-1000XM4"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="category">Category <span className="text-red-500">*</span></Label>
                    <Select
                        value={formData.category}
                        onValueChange={(val) => setFormData({ ...formData, category: val })}
                    >
                        <SelectTrigger id="category">
                            <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                            {categories.map((cat) => (
                                <SelectItem key={cat.value} value={cat.value}>
                                    {cat.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Price */}
            <div className="space-y-2">
                <Label htmlFor="price">Price (₹) <span className="text-red-500">*</span></Label>
                <Input
                    id="price"
                    type="number"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    isEdit ? <Save className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />
                )}
                {isEdit ? "Save Changes" : "Add Product"}
            </Button>
        </form>
    )

    if (isEdit) {
        return FormContent
    }

    return (
        <Card className="w-full max-w-lg mx-auto">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Tag className="h-5 w-5 text-primary" />
                    {isEdit ? "Edit Product" : "Add Product Details"}
                </CardTitle>
                <CardDescription>
                    {isEdit ? "Update your product information below." : "Enter product information to add to your inventory or order."}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {FormContent}
            </CardContent>
        </Card>
    )
}
