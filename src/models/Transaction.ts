// Union types for type safety
export type TransactionType = "income" | "expense";

export type Category =
  | "Salary" | "Freelance" | "Investment"        // income
  | "Food" | "Travel" | "Shopping"               // expense
  | "Bills" | "Entertainment" | "Health" | "Other";

export const INCOME_CATEGORIES: Category[] = ["Salary", "Freelance", "Investment"];
export const EXPENSE_CATEGORIES: Category[] = [
  "Food", "Travel", "Shopping", "Bills", "Entertainment", "Health", "Other"
];

// Interface for raw shape
export interface ITransaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO date "YYYY-MM-DD"
  tags?: string[];
}

// Class adds behavior on top of interface
export class Transaction implements ITransaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: string;
  tags?: string[];

  constructor(data: Omit<ITransaction, "id"> & { id?: string }) {
    this.id = data.id ?? `txn_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    this.type = data.type;
    this.amount = data.amount;
    this.category = data.category;
    this.description = data.description;
    this.date = data.date;
    this.tags = data.tags;
  }

  // Type narrowing methods
  isIncome(): boolean {
    return this.type === "income";
  }

  isExpense(): boolean {
    return this.type === "expense";
  }

  getFormattedAmount(): string {
    const sign = this.isIncome() ? "+" : "-";
    return `${sign}₹${this.amount.toFixed(2)}`;
  }
}