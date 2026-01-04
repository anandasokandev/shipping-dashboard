import type { Metadata } from "next"
import CreateOrderForm from "@/components/orders/create-order-form"
import { Separator } from "@/components/ui/separator"
import { DashboardLayout } from "@/components/dashboard-layout"

export const metadata: Metadata = {
    title: "Create Forward Order",
    description: "Create a new shipment order",
}

export default function CreateOrderPage() {
    return (
        <DashboardLayout>
            <div className="space-y-6 block">
                <div className="space-y-0.5">
                    <h2 className="text-2xl font-bold tracking-tight">Create Forward Order</h2>
                    <p className="text-muted-foreground">
                        Fill in the details below to generate a new shipment.
                    </p>
                </div>
                <Separator className="my-6" />
                <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
                    <div className="flex-1">
                        <CreateOrderForm />
                    </div>
                </div>
            </div>
        </DashboardLayout>
    )
}
