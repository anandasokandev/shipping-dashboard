"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

const recentShipments = [
  {
    awb: "AWB789456123",
    orderId: "ORD-2451",
    customer: "Rajesh Kumar",
    status: "In Transit",
    statusColor: "bg-blue-500",
  },
  {
    awb: "AWB789456124",
    orderId: "ORD-2452",
    customer: "Priya Sharma",
    status: "Delivered",
    statusColor: "bg-green-500",
  },
  {
    awb: "AWB789456125",
    orderId: "ORD-2453",
    customer: "Amit Patel",
    status: "Out for Delivery",
    statusColor: "bg-cyan-500",
  },
  {
    awb: "AWB789456126",
    orderId: "ORD-2454",
    customer: "Sneha Reddy",
    status: "In Transit",
    statusColor: "bg-blue-500",
  },
  {
    awb: "AWB789456127",
    orderId: "ORD-2455",
    customer: "Vikram Singh",
    status: "Pickup Pending",
    statusColor: "bg-yellow-500",
  },
]

export function RecentShipments({ isLoading = false }: { isLoading?: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Shipments</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between pb-4">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-6 w-24" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {recentShipments.map((shipment) => (
              <div
                key={shipment.awb}
                className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium">{shipment.awb}</p>
                  <p className="text-xs text-muted-foreground">
                    {shipment.orderId} • {shipment.customer}
                  </p>
                </div>
                <Badge className={`${shipment.statusColor} text-white`}>{shipment.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
