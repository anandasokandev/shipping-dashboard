"use client"

import { useEffect, useState } from "react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2, Edit } from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { ProductDetailsForm } from "@/components/products/product-details-form"

interface Product {
    id: string
    item_name: string
    sku_code: string
    category: string
    price: string
    currency: string
    is_active: number
}

interface ProductListProps {
    refreshTrigger?: number
}

export function ProductList({ refreshTrigger = 0 }: ProductListProps) {
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)
    const [isEditOpen, setIsEditOpen] = useState(false)

    const fetchProducts = async () => {
        setLoading(true)
        try {
            const res = await fetch("/api/products")
            const data = await res.json()
            if (data.success) {
                setProducts(data.products)
            }
        } catch (error) {
            console.error("Failed to fetch products", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProducts()
    }, [refreshTrigger])

    const handleEditClick = (product: Product) => {
        setEditingProduct(product)
        setIsEditOpen(true)
    }

    const handleEditSuccess = () => {
        setIsEditOpen(false)
        setEditingProduct(null)
        fetchProducts()
    }

    if (loading) {
        return (
            <div className="flex justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
        )
    }

    if (products.length === 0) {
        return (
            <div className="text-center p-8 border rounded-lg bg-gray-50 text-gray-500 text-sm">
                No products found. Add one above.
            </div>
        )
    }

    return (
        <>
            <div className="border rounded-md bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Item Name</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-[80px]">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.map((product) => (
                            <TableRow key={product.id} className="hover:bg-slate-50/50">
                                <TableCell className="font-medium">{product.item_name}</TableCell>
                                <TableCell>{product.sku_code}</TableCell>
                                <TableCell className="capitalize">{product.category ? product.category.replace(/_/g, ' ') : '-'}</TableCell>
                                <TableCell>
                                    {product.currency} {Number(product.price).toFixed(2)}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={product.is_active ? "default" : "secondary"}>
                                        {product.is_active ? "Active" : "Inactive"}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Button variant="ghost" size="icon" onClick={() => handleEditClick(product)}>
                                        <Edit className="h-4 w-4 text-gray-500" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Product</DialogTitle>
                        <DialogDescription>
                            Make changes to your product here. Click save when you're done.
                        </DialogDescription>
                    </DialogHeader>
                    {editingProduct && (
                        <div className="py-4">
                            <ProductDetailsForm
                                key={editingProduct.id}
                                isEdit={true}
                                initialData={{
                                    id: editingProduct.id,
                                    itemName: editingProduct.item_name,
                                    sku: editingProduct.sku_code,
                                    category: editingProduct.category,
                                    price: editingProduct.price,
                                    isActive: !!editingProduct.is_active
                                }}
                                onSuccess={handleEditSuccess}
                            />
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}
