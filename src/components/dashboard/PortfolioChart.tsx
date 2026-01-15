"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { AssetWithQuote } from "@/actions/assets";

interface PortfolioChartProps {
  assets: AssetWithQuote[];
}

export function PortfolioChart({ assets }: PortfolioChartProps) {
  const chartData = assets.map((asset) => ({
    symbol: asset.symbol,
    value: asset.currentValue ?? 0,
    cost: asset.buyPriceEUR * asset.shares,
    gainLoss: asset.gainLoss ?? 0,
    gainLossPercent: asset.gainLossPercent ?? 0,
  }));

  if (assets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Übersicht</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            Keine Assets im Portfolio
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Portfolio Übersicht</CardTitle>
        <p className="text-sm text-muted-foreground">
          Aktueller Wert pro Asset
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type="number"
                tickFormatter={(value) =>
                  value.toLocaleString("de-DE", {
                    style: "currency",
                    currency: "EUR",
                    notation: "compact",
                  })
                }
              />
              <YAxis dataKey="symbol" type="category" width={60} />
              <Tooltip
                formatter={(value: number, name: string) => [
                  value.toLocaleString("de-DE", {
                    style: "currency",
                    currency: "EUR",
                  }),
                  name === "value" ? "Wert" : "Kosten",
                ]}
                labelFormatter={(label) => `Symbol: ${label}`}
              />
              <Bar dataKey="value" name="Wert" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.gainLoss >= 0 ? "#22c55e" : "#ef4444"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
