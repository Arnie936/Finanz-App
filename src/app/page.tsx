import { getTotalBalance, getExpensesByCategory } from "@/actions/transactions";
import { getAssetsWithQuotes, getPortfolioSummary } from "@/actions/assets";
import { NetWorthCard } from "@/components/dashboard/NetWorthCard";
import { ExpenseChart } from "@/components/dashboard/ExpenseChart";
import { PortfolioChart } from "@/components/dashboard/PortfolioChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [balance, expenses, assets, portfolioSummary] = await Promise.all([
    getTotalBalance(),
    getExpensesByCategory(),
    getAssetsWithQuotes(),
    getPortfolioSummary(),
  ]);

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {/* Net Worth Card */}
      <div className="mb-8">
        <NetWorthCard
          cashBalance={balance.balance}
          portfolioValue={portfolioSummary.totalValue}
        />
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Einnahmen (gesamt)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {balance.income.toLocaleString("de-DE", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ausgaben (gesamt)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {balance.expenses.toLocaleString("de-DE", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Portfolio G/V
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                portfolioSummary.totalGainLoss >= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {portfolioSummary.totalGainLoss.toLocaleString("de-DE", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Assets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {portfolioSummary.assetCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        <ExpenseChart data={expenses} />
        <PortfolioChart assets={assets} />
      </div>

      {/* Quick Links */}
      <div className="grid md:grid-cols-2 gap-4">
        <Link href="/transactions">
          <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
            <CardHeader>
              <CardTitle>Cashflow Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Einnahmen und Ausgaben verwalten
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/portfolio">
          <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
            <CardHeader>
              <CardTitle>Portfolio Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Aktien und Investments verwalten
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
