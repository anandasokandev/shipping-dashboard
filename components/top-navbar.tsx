"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronsLeft, ClipboardList, Zap, Search, ChevronDown, Menu, Wallet, Plus, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MobileSidebar } from "./mobile-sidebar"
import { RechargeModal } from "@/components/wallet/recharge-modal"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { useUser } from "@/components/providers/user-provider"

export function TopNavbar() {
  const [isRechargeOpen, setIsRechargeOpen] = useState(false)
  const { user, logout } = useUser()

  const walletBalance = user?.wallet?.balance ? Number(user.wallet.balance) : 0
  const initials = user?.first_name ? user.first_name.substring(0, 2).toUpperCase() : "U"
  const fullName = user ? `${user.first_name} ${user.last_name}` : "User"
  const email = user?.email || "user@example.com"

  return (
    <header className="fixed left-0 right-0 top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 lg:left-64 lg:px-6">
      {/* Left Side */}
      <div className="flex items-center gap-4">
        <MobileSidebar />
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div className="hidden md:flex items-center bg-white border border-gray-300 rounded-md shadow-sm overflow-hidden h-9">
          <div className="flex items-center gap-1 px-3 py-1 bg-gray-50 border-r border-gray-200 h-full cursor-pointer hover:bg-gray-100">
            <span className="text-sm font-medium text-gray-600">AWB</span>
            <ChevronDown className="h-3 w-3 text-gray-400" />
          </div>
          <div className="relative flex items-center">
            <input
              className="px-3 py-1 text-sm outline-none w-[200px] lg:w-[300px] placeholder:text-gray-400"
              placeholder="Search multiple AWBs"
            />
          </div>
        </div>

        {/* Quick Actions Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="flex bg-[#1a1f2c] text-white hover:bg-[#1a1f2c] gap-2 rounded-full px-5 h-9 font-medium">
              <Zap className="h-4 w-4 fill-white" />
              Quick Actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[280px] p-1">
            <DropdownMenuItem asChild>
              <Link href="/orders/forward/create" className="flex items-center gap-3 p-2 cursor-pointer focus:bg-slate-50">
                <div className="relative">
                  <div className="h-7 w-7 bg-[#2d3448] rounded-[4px] flex items-center justify-center shadow-sm">
                    <span className="w-full h-[1px] bg-gray-500/30 absolute top-1/2 left-0"></span>
                    <span className="h-full w-[1px] bg-gray-500/30 absolute top-0 left-1/2"></span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-[#ef4444] rounded-full p-[2px] border-2 border-white flex items-center justify-center shadow-sm">
                    <ChevronDown className="h-2 w-2 text-white -rotate-90" strokeWidth={4} />
                  </div>
                </div>
                <span className="text-sm font-medium text-slate-700">Create a forward order</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem className="flex items-center gap-3 p-2 cursor-pointer focus:bg-slate-50">
              <div className="relative">
                <div className="h-7 w-7 bg-[#2d3448] rounded-[4px] flex items-center justify-center shadow-sm">
                  <span className="w-full h-[1px] bg-gray-500/30 absolute top-1/2 left-0"></span>
                </div>
                <div className="absolute -bottom-1 -right-1 bg-[#ef4444] rounded-full p-[2px] border-2 border-white flex items-center justify-center shadow-sm">
                  <ChevronDown className="h-2 w-2 text-white rotate-180" strokeWidth={4} />
                </div>
              </div>
              <span className="text-sm font-medium text-slate-700">Create forward orders in bulk</span>
            </DropdownMenuItem>

            <DropdownMenuItem className="flex items-center gap-3 p-2 cursor-pointer focus:bg-slate-50">
              <div className="relative">
                <div className="h-7 w-7 bg-[#2d3448] rounded-[4px] shadow-sm"></div>
                <div className="absolute -bottom-1 -right-1 bg-[#ef4444] rounded-full p-[2px] border-2 border-white flex items-center justify-center shadow-sm">
                  <ChevronDown className="h-2 w-2 text-white rotate-90" strokeWidth={4} />
                </div>
              </div>
              <span className="text-sm font-medium text-slate-700">Create a reverse pickup order</span>
            </DropdownMenuItem>

            <DropdownMenuItem className="flex items-center gap-3 p-2 cursor-pointer focus:bg-slate-50">
              <div className="relative h-7 w-9">
                <div className="absolute inset-0 bg-[#2d3448] rounded-sm shadow-sm" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 60%, 75% 60%, 75% 100%, 0 100%)' }}></div>
                <div className="absolute bottom-0 right-0 h-3 w-3 bg-[#ef4444] rounded-full border-2 border-white translate-y-0.5"></div>
                <div className="absolute bottom-0 left-1.5 h-3 w-3 bg-[#ef4444] rounded-full border-2 border-white translate-y-0.5"></div>
              </div>
              <span className="text-sm font-medium text-slate-700">Create a pickup request</span>
            </DropdownMenuItem>

            <DropdownMenuItem className="flex items-center gap-3 p-2 cursor-pointer focus:bg-slate-50" onClick={() => setIsRechargeOpen(true)}>
              <div className="relative h-7 w-9 bg-[#2d3448] rounded-md flex items-center shadow-sm">
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#ef4444] rounded-t-md"></div>
                <div className="absolute right-1 w-1 h-1 bg-white rounded-full"></div>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-700">Recharge Wallet</span>
                <span className="text-xs text-slate-500">Balance: ₹{walletBalance.toFixed(2)}</span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Avatar */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3e4559] text-sm font-medium text-white shadow-sm ring-2 ring-white">
                {initials}
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{fullName}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer text-red-600 focus:text-red-600" onClick={() => logout()}>
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Recharge Modal */}
      <RechargeModal open={isRechargeOpen} onOpenChange={setIsRechargeOpen} currentBalance={walletBalance} />
    </header>
  )
}
