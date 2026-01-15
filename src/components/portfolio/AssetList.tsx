"use client";

import { useTransition } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deleteAsset, type AssetWithQuote } from "@/actions/assets";

interface AssetListProps {
  assets: AssetWithQuote[];
}

function formatCurrency(value: number | null, currency: string): string {
  if (value === null) return "—";
  return value.toLocaleString("de-DE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  });
}

function formatPercent(value: number | null): string {
  if (value === null) return "—";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function AssetList({ assets }: AssetListProps) {
  const [isPending, startTransition] = useTransition();

  // Gesamtsummen berechnen (alle Werte bereits in EUR)
  const totalValue = assets.reduce((sum, a) => sum + (a.currentValue ?? 0), 0);
  const totalCost = assets.reduce(
    (sum, a) => sum + a.buyPriceEUR * a.shares,
    0
  );
  const totalGainLoss = totalValue - totalCost;
  const totalGainLossPercent =
    totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

  async function handleDelete(id: string) {
    startTransition(async () => {
      await deleteAsset(id);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Portfolio</CardTitle>
        {/* Portfolio Zusammenfassung */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
          <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <div className="text-muted-foreground">Gesamtkosten</div>
            <div className="font-bold">
              {formatCurrency(totalCost, "EUR")}
            </div>
          </div>
          <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <div className="text-muted-foreground">Aktueller Wert</div>
            <div className="font-bold">
              {formatCurrency(totalValue, "EUR")}
            </div>
          </div>
          <div
            className={`p-3 rounded-lg ${
              totalGainLoss >= 0
                ? "bg-green-100 dark:bg-green-900"
                : "bg-red-100 dark:bg-red-900"
            }`}
          >
            <div
              className={
                totalGainLoss >= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }
            >
              Gewinn/Verlust
            </div>
            <div
              className={`font-bold ${
                totalGainLoss >= 0
                  ? "text-green-700 dark:text-green-300"
                  : "text-red-700 dark:text-red-300"
              }`}
            >
              {formatCurrency(totalGainLoss, "EUR")}
            </div>
          </div>
          <div
            className={`p-3 rounded-lg ${
              totalGainLoss >= 0
                ? "bg-green-100 dark:bg-green-900"
                : "bg-red-100 dark:bg-red-900"
            }`}
          >
            <div
              className={
                totalGainLoss >= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }
            >
              Rendite
            </div>
            <div
              className={`font-bold ${
                totalGainLoss >= 0
                  ? "text-green-700 dark:text-green-300"
                  : "text-red-700 dark:text-red-300"
              }`}
            >
              {formatPercent(totalGainLossPercent)}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {assets.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Noch keine Assets im Portfolio
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Anzahl</TableHead>
                  <TableHead className="text-right">Kaufpreis</TableHead>
                  <TableHead className="text-right">Aktueller Kurs</TableHead>
                  <TableHead className="text-right">Wert</TableHead>
                  <TableHead className="text-right">G/V</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assets.map((asset) => (
                  <TableRow key={asset.id}>
                    <TableCell className="font-mono font-bold">
                      {asset.symbol}
                    </TableCell>
                    <TableCell className="max-w-[150px] truncate">
                      {asset.name || "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {asset.shares.toLocaleString("de-DE")}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(asset.buyPriceEUR, "EUR")}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(asset.currentPriceEUR, "EUR")}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(asset.currentValue, "EUR")}
                    </TableCell>
                    <TableCell
                      className={`text-right font-medium ${
                        (asset.gainLoss ?? 0) >= 0
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      <div>{formatCurrency(asset.gainLoss, "EUR")}</div>
                      <div className="text-xs">
                        {formatPercent(asset.gainLossPercent)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(asset.id)}
                        disabled={isPending}
                      >
                        Löschen
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
