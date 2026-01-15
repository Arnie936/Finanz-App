"use client";

import { useState, useTransition } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deleteTransaction } from "@/actions/transactions";
import { TRANSACTION_CATEGORIES } from "@/types";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import type { Transaction } from "@prisma/client";

interface TransactionListProps {
  transactions: Transaction[];
}

const MONTHS = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

function getCategoryLabel(category: string, type: string): string {
  const categories =
    type === "income"
      ? TRANSACTION_CATEGORIES.income
      : TRANSACTION_CATEGORIES.expense;
  const found = categories.find((c) => c.value === category);
  return found?.label ?? category;
}

export function TransactionList({ transactions }: TransactionListProps) {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    currentDate.getMonth().toString()
  );
  const [selectedYear, setSelectedYear] = useState(
    currentDate.getFullYear().toString()
  );
  const [isPending, startTransition] = useTransition();

  // Filtern nach Monat und Jahr
  const filteredTransactions = transactions.filter((t) => {
    const date = new Date(t.date);
    return (
      date.getMonth() === parseInt(selectedMonth) &&
      date.getFullYear() === parseInt(selectedYear)
    );
  });

  // Berechne Summen
  const income = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expenses = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expenses;

  // Jahre für Dropdown (letzten 5 Jahre)
  const years = Array.from({ length: 5 }, (_, i) =>
    (currentDate.getFullYear() - i).toString()
  );

  async function handleDelete(id: string) {
    startTransition(async () => {
      await deleteTransaction(id);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaktionen</CardTitle>
        <div className="flex gap-4 mt-4">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((month, index) => (
                <SelectItem key={index} value={index.toString()}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {/* Monatliche Zusammenfassung */}
        <div className="grid grid-cols-3 gap-4 mt-4 text-sm">
          <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
            <div className="text-green-600 dark:text-green-400">Einnahmen</div>
            <div className="font-bold text-green-700 dark:text-green-300">
              {income.toLocaleString("de-DE", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </div>
          <div className="p-3 bg-red-100 dark:bg-red-900 rounded-lg">
            <div className="text-red-600 dark:text-red-400">Ausgaben</div>
            <div className="font-bold text-red-700 dark:text-red-300">
              {expenses.toLocaleString("de-DE", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </div>
          <div
            className={`p-3 rounded-lg ${
              balance >= 0
                ? "bg-blue-100 dark:bg-blue-900"
                : "bg-orange-100 dark:bg-orange-900"
            }`}
          >
            <div
              className={
                balance >= 0
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-orange-600 dark:text-orange-400"
              }
            >
              Saldo
            </div>
            <div
              className={`font-bold ${
                balance >= 0
                  ? "text-blue-700 dark:text-blue-300"
                  : "text-orange-700 dark:text-orange-300"
              }`}
            >
              {balance.toLocaleString("de-DE", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filteredTransactions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Keine Transaktionen in diesem Monat
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Datum</TableHead>
                <TableHead>Kategorie</TableHead>
                <TableHead>Notiz</TableHead>
                <TableHead className="text-right">Betrag</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>
                    {format(new Date(transaction.date), "dd.MM.yyyy", {
                      locale: de,
                    })}
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      {getCategoryLabel(transaction.category, transaction.type)}
                      {transaction.isRecurring && (
                        <span className="text-xs bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded">
                          Abo
                        </span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {transaction.note || "-"}
                  </TableCell>
                  <TableCell
                    className={`text-right font-medium ${
                      transaction.type === "income"
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}
                    {transaction.amount.toLocaleString("de-DE", {
                      style: "currency",
                      currency: "EUR",
                    })}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(transaction.id)}
                      disabled={isPending}
                    >
                      Löschen
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
