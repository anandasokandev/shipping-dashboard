"use client"

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'

interface User {
    id: number
    first_name: string
    last_name: string
    email: string
    phone: string
    role: string
    is_active: number
    tenant: {
        id: number
        name: string
        slug: string
        status: string
    }
    wallet: {
        balance: number
        currency: string
    }
}

interface UserContextType {
    user: User | null
    loading: boolean
    refetch: () => Promise<void>
    logout: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()
    const pathname = usePathname()

    const fetchUser = async () => {
        try {
            const res = await fetch('/api/auth/me')
            if (res.ok) {
                const data = await res.json()
                if (data.success) {
                    setUser(data.user)
                } else {
                    setUser(null)
                }
            } else {
                setUser(null)
            }
        } catch (error) {
            console.error('Failed to fetch user', error)
            setUser(null)
        } finally {
            setLoading(false)
        }
    }

    const logout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            setUser(null)
            router.push("/login")
        } catch (e) {
            console.error(e)
        }
    }

    useEffect(() => {
        // Don't fetch on public pages to save resources, or do if we want persistent login state in header
        // Ideally we should always fetch to check session validity unless we use middleware for protection
        // Middleware handles protection, here we just want data.
        if (!['/login', '/register', '/forgot-password'].includes(pathname)) {
            fetchUser()
        } else {
            setLoading(false)
        }
    }, [pathname])

    return (
        <UserContext.Provider value={{ user, loading, refetch: fetchUser, logout }}>
            {children}
        </UserContext.Provider>
    )
}

export function useUser() {
    const context = useContext(UserContext)
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider')
    }
    return context
}
