"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Truck } from "lucide-react"
import { Button } from "@/components/ui/button"

export function UpcomingPickups() {
    return (
        <Card className="w-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                    <Truck className="h-5 w-5 text-gray-500" />
                    Upcoming Pickups
                </CardTitle>
                <Button variant="ghost" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 text-sm h-8 px-2">
                    + Create New Pickup
                </Button>
            </CardHeader>
            <CardContent className="min-h-[150px] flex flex-col items-center justify-center text-center">
                <p className="font-medium text-gray-900">No upcoming pickups</p>
                <p className="text-sm text-gray-500">Your upcoming pickup requests appear here</p>
            </CardContent>
        </Card>
    )
}
