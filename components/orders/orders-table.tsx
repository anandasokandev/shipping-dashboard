"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, Edit, FileCheck, X, MoreHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { DataTable, type Column } from "@/components/ui/data-table"

interface Order {
  id: string
  customer: string
  pincode: string
  paymentMode: "COD" | "Prepaid"
  weight: string
  status: "Draft" | "Manifested" | "Cancelled"
}

const mockOrders: Order[] = [
  {
    id: "ORD-2451",
    customer: "Rajesh Kumar",
    pincode: "400001",
    paymentMode: "COD",
    weight: "2.5 kg",
    status: "Draft",
  },
  {
    id: "ORD-2452",
    customer: "Priya Sharma",
    pincode: "110001",
    paymentMode: "Prepaid",
    weight: "1.2 kg",
    status: "Manifested",
  },
  {
    id: "ORD-2453",
    customer: "Amit Patel",
    pincode: "560001",
    paymentMode: "COD",
    weight: "3.8 kg",
    status: "Draft",
  },
  {
    id: "ORD-2454",
    customer: "Sneha Reddy",
    pincode: "500001",
    paymentMode: "Prepaid",
    weight: "0.8 kg",
    status: "Manifested",
  },
  {
    id: "ORD-2455",
    customer: "Vikram Singh",
    pincode: "600001",
    paymentMode: "COD",
    weight: "4.2 kg",
    status: "Draft",
  },
]

export function OrdersTable() {
  const { toast } = useToast()
  const [orders] = useState<Order[]>(mockOrders)
  const [isLoading] = useState(false)

  const handleManifest = (orderId: string) => {
    toast({
      title: "Order Manifested",
      description: `Order ${orderId} has been successfully manifested.`,
    })
  }

  const handleCancel = (orderId: string) => {
    toast({
      title: "Order Cancelled",
      description: `Order ${orderId} has been cancelled.`,
      variant: "destructive",
    })
  }

  const getStatusBadge = (status: Order["status"]) => {
    const colors = {
      Draft: "bg-yellow-500",
      Manifested: "bg-green-500",
      Cancelled: "bg-red-500",
    }
    return <Badge className={`${colors[status]} text-white`}>{status}</Badge>
  }

  const columns: Column<Order>[] = [
    {
      header: "Order ID",
      accessor: "id",
      className: "font-medium",
    },
    {
      header: "Customer Name",
      accessor: "customer",
    },
    {
      header: "Pincode",
      accessor: "pincode",
    },
    {
      header: "Payment Mode",
      accessor: (row) => <Badge variant={row.paymentMode === "COD" ? "default" : "secondary"}>{row.paymentMode}</Badge>,
    },
    {
      header: "Weight",
      accessor: "weight",
    },
    {
      header: "Status",
      accessor: (row) => getStatusBadge(row.status),
    },
    {
      header: "Actions",
      accessor: (row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Eye className="mr-2 h-4 w-4" />
              View
            </DropdownMenuItem>
            {row.status === "Draft" && (
              <>
                <DropdownMenuItem>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleManifest(row.id)}>
                  <FileCheck className="mr-2 h-4 w-4" />
                  Manifest
                </DropdownMenuItem>
              </>
            )}
            {row.status !== "Manifested" && (
              <DropdownMenuItem onClick={() => handleCancel(row.id)} className="text-destructive">
                <X className="mr-2 h-4 w-4" />
                Cancel
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      headerClassName: "text-right",
    },
  ]

  return <DataTable data={orders} columns={columns} rowKey="id" isLoading={isLoading} emptyMessage="No orders found" />
}
