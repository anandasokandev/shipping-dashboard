"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp } from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Bar, BarChart, ResponsiveContainer, XAxis, Tooltip, Legend, PieChart, Pie, Cell } from "recharts"

const data = [
    { name: "29 Dec", delivered: 1, returned: 0, inTransit: 0 },
    { name: "31 Dec", delivered: 0, returned: 0, inTransit: 1 },
    // Add more empty days to match the look if needed
]

const gaugeData = [
    { name: "value", value: 100 },
    { name: "remainder", value: 0 },
]
const COLORS = ["#10b981", "#e5e7eb"] // Green and Gray

function Gauge({ value, label, subLabel }: { value: number; label: string; subLabel: string }) {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return <div className="h-[120px] w-full flex items-center justify-center"><div className="h-[60px] w-[120px] bg-muted/20 animate-pulse rounded-t-full" /></div>

    return (
        <div className="flex flex-col items-center justify-center">
            <div className="relative w-[120px] h-[60px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={gaugeData}
                            cx="50%"
                            cy="100%"
                            startAngle={180}
                            endAngle={0}
                            innerRadius={40}
                            outerRadius={55}
                            paddingAngle={0}
                            dataKey="value"
                        >
                            <Cell key="value" fill={COLORS[0]} />
                            <Cell key="remainder" fill={COLORS[1]} />
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute bottom-0 left-0 right-0 text-center transform translate-y-1">
                    <span className="text-xl font-bold">{value}%</span>
                </div>
            </div>
            <div className="mt-2 text-center">
                <p className="text-sm font-medium">{label}</p>
                <p className="text-xs text-muted-foreground">{subLabel}</p>
            </div>
        </div>
    )
}

export function PerformanceSection() {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    return (
        <Card className="w-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 border-b">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-gray-500" />
                    Your Performance
                </CardTitle>
                <Select defaultValue="14days">
                    <SelectTrigger className="w-[130px] h-8 text-xs">
                        <SelectValue placeholder="Select period" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="14days">Last 14 Days</SelectItem>
                        <SelectItem value="30days">Last 30 Days</SelectItem>
                    </SelectContent>
                </Select>
            </CardHeader>
            <CardContent className="pt-6">
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="flex justify-center">
                        <Gauge value={100} label="On-Time Delivery Attempt" subLabel="Average time for first attempt: 3 Days" />
                    </div>
                    <div className="flex justify-center">
                        <Gauge value={100} label="Successful Delivery Rate" subLabel="First Attempt Delivery: 100%" />
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-500">Performance Trend</h4>
                    </div>
                    <div className="h-[300px] w-full">
                        {mounted ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data} barCategoryGap="20%">
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} tickMargin={10} />
                                    <Tooltip />
                                    <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px' }} />
                                    <Bar dataKey="delivered" name="Delivered" fill="#10b981" radius={[2, 2, 0, 0]} barSize={20} />
                                    <Bar dataKey="returned" name="Returned" fill="#ef4444" radius={[2, 2, 0, 0]} barSize={20} />
                                    <Bar dataKey="inTransit" name="In Transit" fill="#e5e7eb" radius={[2, 2, 0, 0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full w-full bg-muted/10 animate-pulse rounded-md" />
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
