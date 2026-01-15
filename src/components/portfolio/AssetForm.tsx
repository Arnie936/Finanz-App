"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createAsset } from "@/actions/assets";

export function AssetForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currency, setCurrency] = useState("EUR");

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);

    try {
      const symbol = formData.get("symbol") as string;
      const shares = parseFloat(formData.get("shares") as string);
      const buyPrice = parseFloat(formData.get("buyPrice") as string);

      await createAsset({
        symbol,
        shares,
        buyPrice,
        currency,
      });

      // Reset form
      const form = document.getElementById("asset-form") as HTMLFormElement;
      form?.reset();
      setCurrency("EUR");
    } catch (error) {
      console.error("Fehler beim Speichern:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Neues Asset</CardTitle>
      </CardHeader>
      <CardContent>
        <form id="asset-form" action={handleSubmit} className="space-y-4">
          {/* Ticker-Symbol */}
          <div className="space-y-2">
            <Label htmlFor="symbol">Ticker-Symbol</Label>
            <Input
              id="symbol"
              name="symbol"
              required
              placeholder="z.B. AAPL, MSFT, GOOGL"
              className="uppercase"
            />
          </div>

          {/* Anzahl Aktien */}
          <div className="space-y-2">
            <Label htmlFor="shares">Anzahl Aktien</Label>
            <Input
              id="shares"
              name="shares"
              type="number"
              step="0.0001"
              min="0"
              required
              placeholder="0"
            />
          </div>

          {/* Kaufpreis */}
          <div className="space-y-2">
            <Label htmlFor="buyPrice">Kaufpreis pro Aktie</Label>
            <Input
              id="buyPrice"
              name="buyPrice"
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="0.00"
            />
          </div>

          {/* Währung */}
          <div className="space-y-2">
            <Label>Währung</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="EUR">EUR (€)</SelectItem>
                <SelectItem value="GBP">GBP (£)</SelectItem>
                <SelectItem value="CHF">CHF</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Speichern..." : "Asset hinzufügen"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
