"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import { useEffect, useState } from "react"

interface Transaction {
  id: number
  txn_type: 'credit' | 'debit'
  amount: string
  reference_type: string
  reference_id: string
  description: string
  created_at: string
  status: string
}

export function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await fetch('/api/wallet/transactions')
        const text = await res.text()
        try {
          const data = JSON.parse(text)
          if (data.success) {
            setTransactions(data.transactions)
          } else {
            console.error("API Error:", data.error)
          }
        } catch (e) {
          console.error("Invalid JSON response:", text.substring(0, 200))
        }
      } catch (error) {
        console.error("Failed to fetch transactions", error)
      } finally {
        setLoading(false)
      }
    }
    fetchTransactions()
  }, [])

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Transaction History</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {loading ? (
            <div className="text-center text-muted-foreground py-8">Loading transactions...</div>
          ) : transactions.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">No transactions found</div>
          ) : (
            transactions.map((transaction) => {
              const dateObj = new Date(transaction.created_at)
              const dateStr = dateObj.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
              const timeStr = dateObj.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${transaction.txn_type === "credit" ? "bg-green-500/10" : "bg-red-500/10"
                        }`}
                    >
                      {transaction.txn_type === "credit" ? (
                        <ArrowDownLeft className="h-5 w-5 text-green-600" />
                      ) : (
                        <ArrowUpRight className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{transaction.description || transaction.reference_type}</p>
                      <p className="text-xs text-muted-foreground">
                        {dateStr} at {timeStr}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-lg font-semibold ${transaction.txn_type === "credit" ? "text-green-600" : "text-red-600"
                        }`}
                    >
                      {transaction.txn_type === "credit" ? "+" : "-"}₹{parseFloat(transaction.amount).toFixed(2)}
                    </p>
                    <Badge variant="outline" className="text-xs uppercase">
                      {transaction.reference_type}
                    </Badge>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
