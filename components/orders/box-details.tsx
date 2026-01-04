"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plane, Truck, Package } from "lucide-react"
import { cn } from "@/lib/utils"

export interface BoxDetail {
    id: string
    packageType: string
    length: string
    breadth: string
    height: string
    weight: string
}

interface RateDisplay {
    express?: { amount: number, etd?: string, tat?: number }
    surface?: { amount: number, etd?: string, tat?: number }
    loading?: boolean
    error?: string
}

interface BoxDetailsProps {
    boxes: BoxDetail[]
    onBoxesChange: (boxes: BoxDetail[]) => void
    volumetricWeight: number
    rates: RateDisplay
    selectedMode: 'surface' | 'express'
    onModeChange: (mode: 'surface' | 'express') => void
}

export function BoxDetails({ boxes, onBoxesChange, volumetricWeight, rates, selectedMode, onModeChange }: BoxDetailsProps) {
    const [activeBox, setActiveBox] = React.useState("0")

    const handleBoxChange = (index: number, field: keyof BoxDetail, value: string) => {
        const newBoxes = [...boxes]
        newBoxes[index] = { ...newBoxes[index], [field]: value }
        onBoxesChange(newBoxes)
    }

    const addBox = () => {
        const newBox = {
            id: crypto.randomUUID(),
            packageType: "cardboard",
            length: "1",
            breadth: "1",
            height: "1",
            weight: ""
        }
        onBoxesChange([...boxes, newBox])
        setActiveBox(boxes.length.toString())
    }

    const removeBox = (index: number) => {
        if (boxes.length <= 1) return
        const newBoxes = boxes.filter((_, i) => i !== index)
        onBoxesChange(newBoxes)
        setActiveBox("0")
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 bg-blue-50/50">
                <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-base text-blue-900">Box Details</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <Tabs value={activeBox} onValueChange={setActiveBox} className="w-full">
                    <div className="flex items-center border-b px-4">
                        <TabsList className="bg-transparent h-auto p-0 gap-4">
                            {boxes.map((_, index) => (
                                <TabsTrigger
                                    key={index}
                                    value={index.toString()}
                                    className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none px-2 py-3 bg-transparent"
                                >
                                    <Package className="h-3 w-3 mr-2" />
                                    {index + 1}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        <button
                            onClick={addBox}
                            className="ml-auto text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center px-4 py-3"
                            type="button"
                        >
                            + Add Box
                        </button>
                    </div>

                    {boxes.map((box, index) => (
                        <TabsContent key={index} value={index.toString()} className="p-4 space-y-4">
                            <div className="space-y-3">
                                <Label className="text-xs font-semibold text-gray-500 uppercase">Box {index + 1}</Label>

                                <div className="space-y-2">
                                    <Label>Package Type</Label>
                                    <Select
                                        value={box.packageType}
                                        onValueChange={(val) => handleBoxChange(index, 'packageType', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="cardboard">Cardboard Box</SelectItem>
                                            <SelectItem value="plastic">Plastic Cover / Flyer</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <p className="text-xs text-muted-foreground">Select package which will be used to ship</p>
                                </div>

                                <div className="space-y-2">
                                    <Label>Size</Label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            placeholder="L"
                                            className="h-10"
                                            value={box.length}
                                            onChange={(e) => handleBoxChange(index, 'length', e.target.value)}
                                            type="number"
                                            min="0.1"
                                            step="any"
                                        />
                                        <Input
                                            placeholder="B"
                                            className="h-10"
                                            value={box.breadth}
                                            onChange={(e) => handleBoxChange(index, 'breadth', e.target.value)}
                                            type="number"
                                            min="0.1"
                                            step="any"
                                        />
                                        <Input
                                            placeholder="H"
                                            className="h-10"
                                            value={box.height}
                                            onChange={(e) => handleBoxChange(index, 'height', e.target.value)}
                                            type="number"
                                            min="0.1"
                                            step="any"
                                        />
                                        <div className="bg-gray-100 px-3 py-2 rounded text-sm text-gray-500">cm</div>
                                    </div>
                                    <p className="text-xs text-muted-foreground">Length + Breadth + Height should be at-least 15 cm</p>
                                </div>

                                <div className="space-y-2">
                                    <Label>Package weight</Label>
                                    <div className="flex items-center gap-1">
                                        <Input
                                            placeholder="Enter package weight"
                                            value={box.weight}
                                            onChange={(e) => handleBoxChange(index, 'weight', e.target.value)}
                                            type="number"
                                            min="0"
                                            step="0.01"
                                        />
                                        <div className="bg-gray-100 px-3 py-2 rounded text-sm text-gray-500">gm</div>
                                    </div>
                                    <p className="text-xs text-muted-foreground">Packaged weight should be at least 50 grams</p>
                                </div>
                            </div>
                        </TabsContent>
                    ))}
                </Tabs>

                <div className="bg-blue-50/50 p-4 border-t border-b border-blue-100">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-blue-900 font-medium">Total Chargeable Weight</span>
                        <span className="font-bold text-blue-900">
                            {volumetricWeight > 0 ? `${volumetricWeight} kg` : '--'}
                        </span>
                    </div>
                </div>

                <div className="p-4 space-y-2">
                    <Label className="font-semibold">Choose shipping mode</Label>
                    <div className="grid grid-cols-2 gap-3">
                        <div
                            className={cn(
                                "border rounded-lg p-4 cursor-pointer transition-all hover:border-blue-400 relative overflow-hidden",
                                selectedMode === 'surface' ? "border-blue-500 bg-blue-50/30 ring-1 ring-blue-500" : "border-gray-200"
                            )}
                            onClick={() => onModeChange('surface')}
                        >
                            {selectedMode === 'surface' && <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />}
                            <div className="flex items-center gap-2 mb-2">
                                <Truck className="h-4 w-4 text-gray-500" />
                                <span className="font-bold text-sm text-gray-700 uppercase">Surface</span>
                            </div>
                            <div className="flex flex-col">
                                <div className="text-xl font-bold">
                                    {rates.loading ? "..." : (rates.surface?.amount ? `₹${rates.surface.amount}` : '---')}
                                </div>
                                {rates.surface?.etd && (
                                    <span className="text-xs text-muted-foreground mt-1">
                                        {rates.surface.etd}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div
                            className={cn(
                                "border rounded-lg p-4 cursor-pointer transition-all hover:border-blue-400 relative overflow-hidden",
                                selectedMode === 'express' ? "border-blue-500 bg-blue-50/30 ring-1 ring-blue-500" : "border-gray-200"
                            )}
                            onClick={() => onModeChange('express')}
                        >
                            {rates.express?.tat && rates.surface?.tat && rates.express.tat < rates.surface.tat && (
                                <div className="absolute top-0 right-0 bg-green-100 text-green-700 text-[10px] px-2 py-1 rounded-bl-lg font-bold shadow-sm z-10">
                                    Fastest Delivery
                                </div>
                            )}
                            {selectedMode === 'express' && <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />}
                            <div className="flex items-center gap-2 mb-2">
                                <Plane className="h-4 w-4 text-gray-500" />
                                <span className="font-bold text-sm text-gray-700 uppercase">Express</span>
                            </div>
                            <div className="flex flex-col">
                                <div className="text-xl font-bold">
                                    {rates.loading ? "..." : (rates.express?.amount ? `₹${rates.express.amount}` : '---')}
                                </div>
                                {rates.express?.etd && (
                                    <span className="text-xs text-muted-foreground mt-1">
                                        {rates.express.etd}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
