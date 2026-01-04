import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, User, MapPin, Truck, CreditCard } from "lucide-react"

export function ShipmentMetadata({ awb }: { awb: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shipment Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3">
          <Package className="mt-0.5 h-5 w-5 text-muted-foreground" />
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">Order ID</p>
            <p className="text-sm text-muted-foreground">ORD-2451</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <User className="mt-0.5 h-5 w-5 text-muted-foreground" />
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">Customer</p>
            <p className="text-sm text-muted-foreground">Rajesh Kumar</p>
            <p className="text-sm text-muted-foreground">+91 98765 43210</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-5 w-5 text-muted-foreground" />
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">Delivery Address</p>
            <p className="text-sm text-muted-foreground">123 MG Road, Andheri West, Mumbai, Maharashtra 400001</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Truck className="mt-0.5 h-5 w-5 text-muted-foreground" />
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">Courier Partner</p>
            <p className="text-sm text-muted-foreground">Blue Dart Express</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Package className="mt-0.5 h-5 w-5 text-muted-foreground" />
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">Weight</p>
            <p className="text-sm text-muted-foreground">2.5 kg</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <CreditCard className="mt-0.5 h-5 w-5 text-muted-foreground" />
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">Payment Mode</p>
            <p className="text-sm text-muted-foreground">Cash on Delivery (COD)</p>
            <p className="text-sm font-semibold">₹1,250.00</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
