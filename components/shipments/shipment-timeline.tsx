"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Circle } from "lucide-react"

const timelineEvents = [
  {
    status: "Delivered",
    location: "Mumbai, Maharashtra",
    timestamp: "Jan 3, 2026 at 2:30 PM",
    description: "Package delivered successfully",
    completed: true,
  },
  {
    status: "Out for Delivery",
    location: "Mumbai Distribution Center",
    timestamp: "Jan 3, 2026 at 8:00 AM",
    description: "Package out for delivery",
    completed: true,
  },
  {
    status: "In Transit",
    location: "Pune Hub",
    timestamp: "Jan 2, 2026 at 6:45 PM",
    description: "Package in transit to destination",
    completed: true,
  },
  {
    status: "Picked Up",
    location: "Bangalore Warehouse",
    timestamp: "Jan 2, 2026 at 10:00 AM",
    description: "Package picked up from origin",
    completed: true,
  },
  {
    status: "Order Created",
    location: "Online",
    timestamp: "Jan 1, 2026 at 3:15 PM",
    description: "Shipment order created",
    completed: true,
  },
]

export function ShipmentTimeline({ awb }: { awb: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tracking Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {timelineEvents.map((event, index) => (
            <div key={index} className="flex gap-4">
              <div className="flex flex-col items-center">
                {event.completed ? (
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                ) : (
                  <Circle className="h-6 w-6 text-muted-foreground" />
                )}
                {index !== timelineEvents.length - 1 && <div className="mt-2 h-full w-0.5 bg-border" />}
              </div>
              <div className="flex-1 space-y-1 pb-6">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{event.status}</p>
                  <p className="text-sm text-muted-foreground">{event.timestamp}</p>
                </div>
                <p className="text-sm text-muted-foreground">{event.location}</p>
                <p className="text-sm">{event.description}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
