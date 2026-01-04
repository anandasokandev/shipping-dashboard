"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Package,
  AlertTriangle,
  Wallet,
  Headphones,
  Scale,
  FileText,
  Info,
  Calculator,
  Settings,
  ChevronRight,
  ChevronDown,
  PackageCheck
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useState } from "react"

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", hasSubmenu: false },
  {
    icon: PackageCheck,
    label: "Orders & Pickups",
    href: "#",
    hasSubmenu: true,
    subItems: [
      { label: "Create Forward Order", href: "/orders/forward/create" },
      { label: "Forward Orders", href: "/orders/forward" },
      { label: "Reverse Orders", href: "#", disabled: true },
      { label: "Pickup Requests", href: "/orders/pickup" },
    ]
  },
  { icon: AlertTriangle, label: "Exceptions & NDR", href: "/exceptions", hasSubmenu: false },
  { icon: Wallet, label: "Wallet", href: "/wallet", hasSubmenu: false },
  { icon: Scale, label: "Disputes", href: "/disputes", hasSubmenu: true },
  { icon: FileText, label: "Reports", href: "/reports", hasSubmenu: false },
  { icon: Info, label: "Information Center", href: "/info", hasSubmenu: true },
  { icon: Calculator, label: "Rate Calculator", href: "/rate-calculator", hasSubmenu: false },
  { icon: Settings, label: "Settings", href: "/settings", hasSubmenu: false },
]

export function SidebarContent({ onLinkClick }: { onLinkClick?: () => void }) {
  const pathname = usePathname()
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({})

  const toggleItem = (label: string) => {
    setOpenItems(prev => ({ ...prev, [label]: !prev[label] }))
  }

  return (
    <div className="flex h-full flex-col bg-[#1a1f2c] text-white">
      {/* Logo Section */}
      <div className="flex h-20 items-center px-6">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold tracking-wider text-white">DELHIVERY</span>
            <div className="h-2 w-2 bg-red-600 rounded-sm inline-block"></div>
          </div>
          <div className="flex justify-end">
            <span className="text-xl font-bold tracking-wider text-[#ff4d4d]">ONE</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {menuItems.map((item) => {
          const Icon = item.icon
          // Active state logic:
          // If simple link: match pathname
          // If submenu: match if any subitem matches pathname
          const isSubItemActive = item.subItems?.some(sub => pathname === sub.href || pathname.startsWith(sub.href))
          const isMainActive = !item.subItems && (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)))
          const isActive = isMainActive || isSubItemActive
          const isOpen = openItems[item.label] || isSubItemActive // Auto expand if active? Or just rely on state.

          if (item.subItems) {
            return (
              <Collapsible
                key={item.label}
                open={isOpen}
                onOpenChange={() => toggleItem(item.label)}
                className="group"
              >
                <CollapsibleTrigger asChild>
                  <button
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[#3e4559] text-white"
                        : "text-gray-300 hover:bg-[#3e4559]/50 hover:text-white"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Icon className={cn("h-5 w-5", isActive ? "text-white" : "text-gray-400 group-hover:text-white")} />
                        {/* Badge dot for Orders if needed */}
                        {item.label === "Orders & Pickups" && (
                          <div className="absolute -bottom-1 -right-1 flex items-center justify-center bg-[#1a1f2c] rounded-full p-[1px]">
                            <div className="h-2.5 w-2.5 rounded-full bg-red-500 border border-[#1a1f2c] flex items-center justify-center">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" className="w-1.5 h-1.5 text-white">
                                <polyline points="20 6 9 17 4 12"></polyline>
                              </svg>
                            </div>
                          </div>
                        )}
                      </div>
                      <span className="font-semibold">{item.label}</span>
                    </div>
                    <ChevronRight
                      className={cn(
                        "h-4 w-4 text-gray-400 transition-transform duration-200 group-hover:text-white",
                        isOpen && "rotate-90"
                      )}
                    />
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1 pt-1">
                  {item.subItems.map((subItem: any) => {
                    if (subItem.disabled) {
                      return (
                        <div key={subItem.label} className="flex items-center justify-between rounded-md py-2 pl-11 pr-3 text-sm font-medium text-gray-500 cursor-not-allowed">
                          <span>{subItem.label}</span>
                          <span className="text-[10px] uppercase bg-gray-700/50 text-gray-400 px-1.5 py-0.5 rounded ml-2 border border-gray-700">Soon</span>
                        </div>
                      )
                    }

                    const isSubActive = pathname === subItem.href
                    return (
                      <Link
                        key={subItem.href}
                        href={subItem.href}
                        onClick={onLinkClick}
                        className={cn(
                          "flex items-center rounded-md py-2 pl-11 pr-3 text-sm font-medium transition-colors",
                          isSubActive
                            ? "text-white"
                            : "text-gray-400 hover:text-white"
                        )}
                      >
                        {subItem.label}
                      </Link>
                    )
                  })}
                </CollapsibleContent>
              </Collapsible>
            )
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onLinkClick}
              className={cn(
                "group flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#3e4559] text-white"
                  : "text-gray-300 hover:bg-[#3e4559]/50 hover:text-white"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className={cn("h-5 w-5", isActive ? "text-white" : "text-gray-400 group-hover:text-white")} />
                <span className="font-semibold">{item.label}</span>
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Footer Decoration */}
      <div className="relative h-32 overflow-hidden opacity-10">
        <div className="absolute bottom-0 left-0 h-full w-full bg-gradient-to-tr from-white to-transparent transform rotate-45 translate-y-1/2 -translate-x-1/2"></div>
      </div>
    </div>
  )
}

export function AppSidebar() {
  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 bg-[#1a1f2c] lg:block">
      <SidebarContent />
    </aside>
  )
}
