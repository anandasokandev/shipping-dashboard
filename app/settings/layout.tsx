import { Metadata } from "next"
import Image from "next/image"

import { Separator } from "@/components/ui/separator"
import { SidebarNav } from "@/components/settings/sidebar-nav"
import { DashboardLayout } from "@/components/dashboard-layout"
import { User, MapPin } from "lucide-react"

export const metadata: Metadata = {
    title: "Settings",
    description: "Manage your account settings and pickup locations.",
}

const sidebarNavItems = [
    {
        title: "User Details",
        href: "/settings",
    },
    {
        title: "Pickup Locations",
        href: "/settings/pickup-locations",
    },
]

interface SettingsLayoutProps {
    children: React.ReactNode
}

export default function SettingsLayout({ children }: SettingsLayoutProps) {
    return (
        <DashboardLayout>
            <div className="space-y-6 p-10 pb-16 block">
                <div className="space-y-0.5">
                    <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
                    <p className="text-muted-foreground">
                        Manage your account settings and set e-mail preferences.
                    </p>
                </div>
                <Separator className="my-6" />
                <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
                    <aside className="-mx-4 lg:w-1/5">
                        <SidebarNav />
                    </aside>
                    <div className="flex-1 lg:max-w-2xl">{children}</div>
                </div>
            </div>
        </DashboardLayout>
    )
}
