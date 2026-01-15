"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createTransaction } from "@/actions/transactions";
import { TRANSACTION_CATEGORIES, type TransactionType } from "@/types";

export function TransactionForm() {
  const [type, setType] = useState<TransactionType>("expense");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories =
    type === "income"
      ? TRANSACTION_CATEGORIES.income
      : TRANSACTION_CATEGORIES.expense;

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);

    try {
      const amount = parseFloat(formData.get("amount") as string);
      const category = formData.get("category") as string;
      const date = new Date(formData.get("date") as string);
      const note = formData.get("note") as string;
      const isRecurring = formData.get("isRecurring") === "on";

      await createTransaction({
        amount,
        type,
        category,
        date,
        note: note || undefined,
        isRecurring,
      });

      // Reset form
      const form = document.getElementById("transaction-form") as HTMLFormElement;
      form?.reset();
    } catch (error) {
      console.error("Fehler beim Speichern:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Neue Transaktion</CardTitle>
      </CardHeader>
      <CardContent>
        <form id="transaction-form" action={handleSubmit} className="space-y-4">
          {/* Typ */}
          <div className="space-y-2">
            <Label>Typ</Label>
            <Select
              value={type}
              onValueChange={(value: TransactionType) => setType(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Einnahme</SelectItem>
                <SelectItem value="expense">Ausgabe</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Betrag */}
          <div className="space-y-2">
            <Label htmlFor="amount">Betrag (EUR)</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="0.00"
            />
          </div>

          {/* Kategorie */}
          <div className="space-y-2">
            <Label>Kategorie</Label>
            <Select name="category" required>
              <SelectTrigger>
                <SelectValue placeholder="Kategorie wählen" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Datum */}
          <div className="space-y-2">
            <Label htmlFor="date">Datum</Label>
            <Input
              id="date"
              name="date"
              type="date"
              required
              defaultValue={new Date().toISOString().split("T")[0]}
            />
          </div>

          {/* Notiz */}
          <div className="space-y-2">
            <Label htmlFor="note">Notiz (optional)</Label>
            <Input id="note" name="note" placeholder="Beschreibung..." />
          </div>

          {/* Wiederkehrend */}
          <div className="flex items-center space-x-2">
            <Checkbox id="isRecurring" name="isRecurring" />
            <Label htmlFor="isRecurring" className="cursor-pointer">
              Wiederkehrend (z.B. Abo)
            </Label>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Speichern..." : "Transaktion hinzufügen"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
