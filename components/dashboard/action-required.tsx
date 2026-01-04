"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ActionItem {
    label: string
    count: number
    action: string
    active?: boolean
}

const actionItems: ActionItem[] = [
    { label: "High Risk Orders", count: 0, action: "Activate now", active: false },
    { label: "Bad Addresses", count: 0, action: "Act Now", active: false },
    { label: "Pending", count: 0, action: "Manifest Now", active: false },
    { label: "To Be Shipped", count: 0, action: "Add to Pickup", active: false },
    { label: "Exceptions and NDR", count: 0, action: "Act Now", active: false },
]

export function ActionRequired() {
    return (
        <Card className="w-full">
            <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium flex items-center gap-2 text-blue-600">
                    <AlertTriangle className="h-5 w-5 text-amber-500 fill-amber-100" />
                    Action Required
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-2">
                    {actionItems.map((item) => (
                        <div key={item.label} className="space-y-1">
                            <p className="text-sm text-muted-foreground font-medium">{item.label}</p>
                            <p className="text-2xl font-bold text-gray-700">{item.count}</p>
                            <Button
                                variant="link"
                                className={`p-0 h-auto text-xs font-normal ${item.active ? "text-blue-600" : "text-gray-300 pointer-events-none"
                                    }`}
                            >
                                {item.action}
                            </Button>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
