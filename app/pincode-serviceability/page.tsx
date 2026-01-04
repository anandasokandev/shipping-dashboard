import { DashboardLayout } from "@/components/dashboard-layout"
import { PincodeServiceabilityForm } from "@/components/pincode-serviceability/pincode-serviceability-form"

export default function PincodeServiceabilityPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Pincode Serviceability</h2>
          <p className="text-muted-foreground">Check if we deliver to a specific pincode</p>
        </div>

        <PincodeServiceabilityForm />
      </div>
    </DashboardLayout>
  )
}
