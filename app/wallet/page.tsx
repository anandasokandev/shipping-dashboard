import { DashboardLayout } from "@/components/dashboard-layout"
import { WalletBalance } from "@/components/wallet/wallet-balance"
import { TransactionHistory } from "@/components/wallet/transaction-history"

export default function WalletPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Wallet</h2>
          <p className="text-muted-foreground">Manage your account balance and transactions</p>
        </div>

        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
          <div className="lg:col-span-2 order-2 lg:order-1">
            <TransactionHistory />
          </div>
          <div className="lg:col-span-1 order-1 lg:order-2">
            <WalletBalance />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
