"use client"

import { PickupLocationsGrid } from "@/components/pickup-locations/pickup-locations-grid"

export default function PickupLocationsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium">Pickup Locations</h3>
                    <p className="text-sm text-muted-foreground">
                        View your registered pickup addresses. To add a new location, please contact support.
                    </p>
                </div>
            </div>
            <PickupLocationsGrid />
        </div>
    )
}
