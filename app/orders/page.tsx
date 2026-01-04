"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { OrdersTable } from "@/components/orders/orders-table"
import { CreateOrderButton } from "@/components/orders/create-order-button"

export default function OrdersPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 800)
    return () => clearTimeout(timer)
  }, [])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Orders</h2>
            <p className="text-muted-foreground">Manage and track all your orders</p>
          </div>
          <CreateOrderButton />
        </div>

        <OrdersTable />
      </div>
    </DashboardLayout>
  )
}
