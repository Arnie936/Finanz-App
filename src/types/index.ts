// Kategorien für Transaktionen
export const TRANSACTION_CATEGORIES = {
  income: [
    { value: "gehalt", label: "Gehalt" },
    { value: "freelance", label: "Freelance" },
    { value: "dividenden", label: "Dividenden" },
    { value: "sonstiges_einkommen", label: "Sonstiges" },
  ],
  expense: [
    { value: "miete", label: "Miete" },
    { value: "essen", label: "Essen" },
    { value: "transport", label: "Transport" },
    { value: "abos", label: "Abos" },
    { value: "versicherung", label: "Versicherung" },
    { value: "unterhaltung", label: "Unterhaltung" },
    { value: "gesundheit", label: "Gesundheit" },
    { value: "sonstiges", label: "Sonstiges" },
  ],
} as const;

export type TransactionType = "income" | "expense";

export type IncomeCategory =
  (typeof TRANSACTION_CATEGORIES.income)[number]["value"];
export type ExpenseCategory =
  (typeof TRANSACTION_CATEGORIES.expense)[number]["value"];
export type TransactionCategory = IncomeCategory | ExpenseCategory;

// Formular-Typen
export interface TransactionFormData {
  amount: number;
  type: TransactionType;
  category: string;
  date: Date;
  note?: string;
  isRecurring: boolean;
}

export interface AssetFormData {
  symbol: string;
  shares: number;
  buyPrice: number;
  currency: string;
}

// Dashboard-Typen
export interface CategorySummary {
  category: string;
  label: string;
  total: number;
  color: string;
}

export interface PortfolioSummary {
  totalValue: number;
  totalCost: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
}
