import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface NetWorthCardProps {
  cashBalance: number;
  portfolioValue: number;
}

export function NetWorthCard({ cashBalance, portfolioValue }: NetWorthCardProps) {
  const netWorth = cashBalance + portfolioValue;

  return (
    <Card className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
      <CardHeader>
        <CardTitle className="text-lg font-medium opacity-90">
          Net Worth
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold mb-6">
          {netWorth.toLocaleString("de-DE", {
            style: "currency",
            currency: "EUR",
          })}
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-white/10 rounded-lg p-3">
            <div className="opacity-75">Cashflow Saldo</div>
            <div className="font-semibold text-lg">
              {cashBalance.toLocaleString("de-DE", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </div>
          <div className="bg-white/10 rounded-lg p-3">
            <div className="opacity-75">Portfolio Wert</div>
            <div className="font-semibold text-lg">
              {portfolioValue.toLocaleString("de-DE", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
