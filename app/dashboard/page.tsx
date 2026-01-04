"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { ActionRequired } from "@/components/dashboard/action-required"
import { UpcomingPickups } from "@/components/dashboard/upcoming-pickups"
import { PerformanceSection } from "@/components/dashboard/performance-section"

export default function DashboardPage() {
    return (
        <DashboardLayout>
            <div className="space-y-6">
                <ActionRequired />
                <UpcomingPickups />
                <PerformanceSection />
            </div>
        </DashboardLayout>
    )
}
