import { DashboardLayout } from "@/components/dashboard-layout"
import { ShipmentTimeline } from "@/components/shipments/shipment-timeline"
import { ShipmentMetadata } from "@/components/shipments/shipment-metadata"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function ShipmentDetailPage({ params }: { params: { awb: string } }) {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/shipments">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Shipment Details</h2>
            <p className="text-muted-foreground">AWB: {params.awb}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ShipmentTimeline awb={params.awb} />
          </div>
          <div>
            <ShipmentMetadata awb={params.awb} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
