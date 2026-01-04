"use client"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Package, Truck, CheckCircle, Wallet } from "lucide-react"

const kpis = [
  {
    title: "Total Shipments",
    value: "1,284",
    change: "+12.5%",
    icon: Package,
    trend: "up",
  },
  {
    title: "In-Transit",
    value: "342",
    change: "+8.2%",
    icon: Truck,
    trend: "up",
  },
  {
    title: "Delivered",
    value: "891",
    change: "+23.1%",
    icon: CheckCircle,
    trend: "up",
  },
  {
    title: "Wallet Balance",
    value: "₹12,450",
    change: "-5.4%",
    icon: Wallet,
    trend: "down",
  },
]

export function KPICards({ isLoading = false }: { isLoading?: boolean }) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <Skeleton className="h-12 w-12 rounded-lg" />
                <Skeleton className="h-4 w-12" />
              </div>
              <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon
        return (
          <Card key={kpi.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <span className={`text-sm font-medium ${kpi.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                  {kpi.change}
                </span>
              </div>
              <div className="mt-4">
                <p className="text-sm text-muted-foreground">{kpi.title}</p>
                <p className="text-2xl font-bold">{kpi.value}</p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
