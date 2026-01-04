import type React from "react"
import { AppSidebar } from "./app-sidebar"
import { TopNavbar } from "./top-navbar"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <AppSidebar />
      <TopNavbar />
      <div className="lg:pl-64">
        <main className="mt-16 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
