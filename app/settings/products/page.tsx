"use client"

import { useState } from "react"
import { ProductDetailsForm } from "@/components/products/product-details-form"
import { ProductList } from "@/components/products/product-list"
import { Separator } from "@/components/ui/separator"

export default function ProductsPage() {
    const [refreshKey, setRefreshKey] = useState(0)

    const handleProductAdded = () => {
        setRefreshKey(prev => prev + 1)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium">Product Details</h3>
                    <p className="text-sm text-muted-foreground">
                        Add and manage your product catalogue.
                    </p>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                <div>
                    <h4 className="mb-4 text-sm font-medium">Add New Product</h4>
                    <ProductDetailsForm onSuccess={handleProductAdded} />
                </div>

                <div>
                    <h4 className="mb-4 text-sm font-medium">Product List</h4>
                    <ProductList refreshTrigger={refreshKey} />
                </div>
            </div>
        </div>
    )
}
