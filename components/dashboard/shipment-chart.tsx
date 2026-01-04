"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts"

const data = [
  { name: "Mon", delivered: 45, inTransit: 32, pending: 12 },
  { name: "Tue", delivered: 52, inTransit: 38, pending: 15 },
  { name: "Wed", delivered: 48, inTransit: 42, pending: 18 },
  { name: "Thu", delivered: 61, inTransit: 35, pending: 10 },
  { name: "Fri", delivered: 55, inTransit: 45, pending: 20 },
  { name: "Sat", delivered: 38, inTransit: 28, pending: 8 },
  { name: "Sun", delivered: 42, inTransit: 30, pending: 14 },
]

export function ShipmentChart({ isLoading = false }: { isLoading?: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shipment Status Overview</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-[300px] w-full" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <XAxis dataKey="name" stroke="#888888" fontSize={12} />
              <YAxis stroke="#888888" fontSize={12} />
              <Tooltip />
              <Legend />
              <Bar dataKey="delivered" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="inTransit" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" fill="var(--chart-4)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
