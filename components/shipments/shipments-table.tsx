"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { DataTable, type Column } from "@/components/ui/data-table"

interface Shipment {
  awb: string
  orderId: string
  courierStatus: string
  pickupStatus: string
  lastUpdated: string
  statusColor: string
}

const mockShipments: Shipment[] = [
  {
    awb: "AWB789456123",
    orderId: "ORD-2451",
    courierStatus: "In Transit",
    pickupStatus: "Picked Up",
    lastUpdated: "2 hours ago",
    statusColor: "bg-blue-500",
  },
  {
    awb: "AWB789456124",
    orderId: "ORD-2452",
    courierStatus: "Delivered",
    pickupStatus: "Picked Up",
    lastUpdated: "1 day ago",
    statusColor: "bg-green-500",
  },
  {
    awb: "AWB789456125",
    orderId: "ORD-2453",
    courierStatus: "Out for Delivery",
    pickupStatus: "Picked Up",
    lastUpdated: "30 mins ago",
    statusColor: "bg-cyan-500",
  },
  {
    awb: "AWB789456126",
    orderId: "ORD-2454",
    courierStatus: "In Transit",
    pickupStatus: "Picked Up",
    lastUpdated: "5 hours ago",
    statusColor: "bg-blue-500",
  },
  {
    awb: "AWB789456127",
    orderId: "ORD-2455",
    courierStatus: "Pickup Pending",
    pickupStatus: "Pending",
    lastUpdated: "Just now",
    statusColor: "bg-yellow-500",
  },
]

export function ShipmentsTable() {
  const { toast } = useToast()
  const [shipments] = useState<Shipment[]>(mockShipments)
  const [isLoading] = useState(false)

  const handleDownloadLabel = (awb: string) => {
    toast({
      title: "Downloading Label",
      description: `Shipping label for ${awb} is being downloaded.`,
    })
  }

  const columns: Column<Shipment>[] = [
    {
      header: "AWB Number",
      accessor: "awb",
      className: "font-medium",
    },
    {
      header: "Order ID",
      accessor: "orderId",
    },
    {
      header: "Courier Status",
      accessor: (row) => <Badge className={`${row.statusColor} text-white`}>{row.courierStatus}</Badge>,
    },
    {
      header: "Pickup Status",
      accessor: (row) => <Badge variant="outline">{row.pickupStatus}</Badge>,
    },
    {
      header: "Last Updated",
      accessor: "lastUpdated",
      className: "text-muted-foreground",
    },
    {
      header: "Actions",
      accessor: (row) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/shipments/${row.awb}`}>
              <Eye className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" onClick={() => handleDownloadLabel(row.awb)}>
            <Download className="h-4 w-4" />
          </Button>
        </div>
      ),
      headerClassName: "text-right",
    },
  ]

  return (
    <DataTable
      data={shipments}
      columns={columns}
      rowKey="awb"
      isLoading={isLoading}
      emptyMessage="No shipments found"
    />
  )
}
