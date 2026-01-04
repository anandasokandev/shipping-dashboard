import { DashboardLayout } from "@/components/dashboard-layout"
import { RateCalculatorForm } from "@/components/rate-calculator/rate-calculator-form"

export default function RateCalculatorPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Rate Calculator</h2>
          <p className="text-muted-foreground">Calculate shipping costs for your deliveries</p>
        </div>

        <RateCalculatorForm />
      </div>
    </DashboardLayout>
  )
}
