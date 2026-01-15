"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import type { TransactionFormData } from "@/types";

export async function createTransaction(data: TransactionFormData) {
  const transaction = await prisma.transaction.create({
    data: {
      amount: data.amount,
      type: data.type,
      category: data.category,
      date: data.date,
      note: data.note || null,
      isRecurring: data.isRecurring,
    },
  });

  revalidatePath("/transactions");
  revalidatePath("/");
  return transaction;
}

export async function getTransactions(month?: number, year?: number) {
  const where: {
    date?: {
      gte: Date;
      lt: Date;
    };
  } = {};

  if (month !== undefined && year !== undefined) {
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 1);
    where.date = {
      gte: startDate,
      lt: endDate,
    };
  }

  return prisma.transaction.findMany({
    where,
    orderBy: { date: "desc" },
  });
}

export async function deleteTransaction(id: string) {
  await prisma.transaction.delete({
    where: { id },
  });

  revalidatePath("/transactions");
  revalidatePath("/");
}

export async function getMonthlyBalance(month?: number, year?: number) {
  const transactions = await getTransactions(month, year);

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expenses,
    balance: income - expenses,
  };
}

export async function getTotalBalance() {
  const transactions = await prisma.transaction.findMany();

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expenses,
    balance: income - expenses,
  };
}

export async function getExpensesByCategory(month?: number, year?: number) {
  const transactions = await getTransactions(month, year);

  const expenses = transactions.filter((t) => t.type === "expense");

  const categoryMap = new Map<string, number>();
  for (const expense of expenses) {
    const current = categoryMap.get(expense.category) || 0;
    categoryMap.set(expense.category, current + expense.amount);
  }

  return Array.from(categoryMap.entries()).map(([category, total]) => ({
    category,
    total,
  }));
}
