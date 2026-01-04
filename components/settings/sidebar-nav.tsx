"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { User, MapPin, Tag } from "lucide-react"

export function SidebarNav({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
    const pathname = usePathname()

    const items = [
        {
            title: "User Details",
            href: "/settings",
            icon: User,
        },
        {
            title: "Pickup Locations",
            href: "/settings/pickup-locations",
            icon: MapPin,
        },
        {
            title: "Product Details",
            href: "/settings/products",
            icon: Tag,
        },
    ]

    return (
        <nav
            className={cn(
                "flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1",
                className
            )}
            {...props}
        >
            {items.map((item) => {
                const Icon = item.icon
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            buttonVariants({ variant: "ghost" }),
                            pathname === item.href
                                ? "bg-muted hover:bg-muted hover:text-black"
                                : "hover:bg-muted hover:no-underline hover:text-black",
                            "justify-start"
                        )}
                    >
                        <Icon className="mr-2 h-4 w-4" />
                        {item.title}
                    </Link>
                )
            })}
        </nav>
    )
}
