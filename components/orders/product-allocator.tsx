"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Plus, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"

export interface Product {
    id: string
    name: string
    sku_code: string
    price: string | number
}

interface ProductAllocatorProps {
    onProductsChange: (products: Product[]) => void
}

export function ProductAllocator({ onProductsChange }: ProductAllocatorProps) {
    const [open, setOpen] = React.useState(false)
    const [products, setProducts] = React.useState<Product[]>([])
    const [selectedProducts, setSelectedProducts] = React.useState<Product[]>([])

    // Fetch products
    React.useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch('/api/products')
                const data = await res.json()
                if (data.success) {
                    // Map API item_name to name
                    setProducts(data.products.map((p: any) => ({ ...p, name: p.item_name, price: p.price, sku_code: p.sku_code, id: p.id })))
                }
            } catch (error) {
                console.error("Failed to fetch products", error)
            }
        }
        fetchProducts()
    }, [])

    const handleSelect = (product: Product) => {
        const isSelected = selectedProducts.find(p => p.id === product.id)
        let newSelected
        if (isSelected) {
            newSelected = selectedProducts.filter(p => p.id !== product.id)
        } else {
            newSelected = [...selectedProducts, product]
        }
        setSelectedProducts(newSelected)
        onProductsChange(newSelected)
        setOpen(false)
    }

    const handleRemove = (productId: string) => {
        const newSelected = selectedProducts.filter(p => p.id !== productId)
        setSelectedProducts(newSelected)
        onProductsChange(newSelected)
    }

    const totalAmount = selectedProducts.reduce((sum, p) => sum + Number(p.price), 0)

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-2">
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={open}
                            className="w-full justify-between"
                        >
                            Select products...
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0">
                        <Command>
                            <CommandInput placeholder="Search product name..." />
                            <CommandList>
                                <CommandEmpty>No product found.</CommandEmpty>
                                <CommandGroup>
                                    {products.map((product) => (
                                        <CommandItem
                                            key={product.id}
                                            value={product.name}
                                            onSelect={() => handleSelect(product)}
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4",
                                                    selectedProducts.find(p => p.id === product.id) ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                            <div className="flex flex-col">
                                                <span>{product.name}</span>
                                                <span className="text-xs text-muted-foreground">SKU: {product.sku_code} - ₹{product.price}</span>
                                            </div>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
            </div>

            {selectedProducts.length > 0 && (
                <div className="space-y-2 border rounded-md p-3 bg-muted/20">
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Selected Products</h4>
                    <div className="flex flex-wrap gap-2">
                        {selectedProducts.map(product => (
                            <Badge key={product.id} variant="secondary" className="flex items-center gap-1 pr-1">
                                {product.name} (₹{product.price})
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-4 w-4 rounded-full hover:bg-muted"
                                    onClick={() => handleRemove(product.id)}
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </Badge>
                        ))}
                    </div>
                    <div className="border-t pt-2 mt-2 flex justify-between text-sm font-medium">
                        <span>Total Items: {selectedProducts.length}</span>
                        <span>Total Amount: ₹{totalAmount.toFixed(2)}</span>
                    </div>
                </div>
            )}
        </div>
    )
}
