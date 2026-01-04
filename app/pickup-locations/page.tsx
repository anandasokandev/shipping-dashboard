"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { PickupLocationsGrid } from "@/components/pickup-locations/pickup-locations-grid"
import { AddLocationButton } from "@/components/pickup-locations/add-location-button"

export default function PickupLocationsPage() {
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
            <h2 className="text-3xl font-bold tracking-tight">Pickup Locations</h2>
            <p className="text-muted-foreground">Manage your pickup addresses</p>
          </div>
          <AddLocationButton />
        </div>

        <PickupLocationsGrid isLoading={isLoading} />
      </div>
    </DashboardLayout>
  )
}
