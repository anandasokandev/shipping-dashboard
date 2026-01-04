"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { MapPin } from "lucide-react"

const mockLocations = [
  {
    id: "1",
    name: "Mumbai Warehouse",
    address: "Plot 123, MIDC Industrial Area, Andheri East",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001",
    phone: "+91 98765 43210",
    isDefault: true,
  },
  {
    id: "2",
    name: "Delhi Store",
    address: "45 Connaught Place, Central Delhi",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110001",
    phone: "+91 98765 43211",
    isDefault: false,
  },
  {
    id: "3",
    name: "Bangalore Office",
    address: "12th Floor, Tech Park, Whitefield",
    city: "Bangalore",
    state: "Karnataka",
    pincode: "560001",
    phone: "+91 98765 43212",
    isDefault: false,
  },
  {
    id: "4",
    name: "Fortune Groups",
    address: "Main Road, Near Market",
    city: "Idukki",
    state: "Kerala",
    pincode: "685588",
    phone: "+91 98765 43213",
    isDefault: false,
  },
]

export function PickupLocationsGrid({ isLoading = false }: { isLoading?: boolean }) {
  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-5 rounded" />
                  <Skeleton className="h-6 w-32" />
                </div>
                <Skeleton className="h-5 w-16" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-9 flex-1" />
                <Skeleton className="h-9 w-9" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {mockLocations.map((location) => (
        <Card key={location.id}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-lg">{location.name}</CardTitle>
              </div>
              {location.isDefault && <Badge variant="secondary">Default</Badge>}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">{location.address}</p>
              <p className="text-muted-foreground">
                {location.city}, {location.state} - {location.pincode}
              </p>
              <p className="text-muted-foreground">{location.phone}</p>
            </div>

          </CardContent>
        </Card>
      ))}
    </div>
  )
}
