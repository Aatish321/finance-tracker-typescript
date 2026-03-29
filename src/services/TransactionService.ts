import { Transaction, ITransaction, TransactionType, Category } from "../models/Transaction";
import { StorageService } from "./StorageService";

export interface FilterOptions {
  type?: TransactionType;
  category?: Category;
  startDate?: string;
  endDate?: string;
}

export interface MonthlySummary {
  month: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  topExpenseCategory?: string;
}

export class TransactionService {
  private transactions: Transaction[];

  constructor() {
    // Hydrate plain objects back into Transaction class instances
    const raw = StorageService.load();
    this.transactions = raw.map(t => new Transaction(t));
  }

  add(data: Omit<ITransaction, "id">): Transaction {
    const txn = new Transaction(data);
    this.transactions.push(txn);
    StorageService.save(this.transactions);
    return txn;
  }

  delete(id: string): boolean {
    const index = this.transactions.findIndex(t => t.id === id);
    if (index === -1) return false;
    this.transactions.splice(index, 1);
    StorageService.save(this.transactions);
    return true;
  }

  getAll(): Transaction[] {
    return [...this.transactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  filter(options: FilterOptions): Transaction[] {
    return this.transactions.filter(t => {
      if (options.type && t.type !== options.type) return false;
      if (options.category && t.category !== options.category) return false;
      if (options.startDate && t.date < options.startDate) return false;
      if (options.endDate && t.date > options.endDate) return false;
      return true;
    });
  }

  getBalance(): number {
    return this.transactions.reduce((acc, t) =>
      t.isIncome() ? acc + t.amount : acc - t.amount, 0
    );
  }

  getTotalIncome(): number {
    return this.transactions
      .filter(t => t.isIncome())
      .reduce((acc, t) => acc + t.amount, 0);
  }

  getTotalExpense(): number {
    return this.transactions
      .filter(t => t.isExpense())
      .reduce((acc, t) => acc + t.amount, 0);
  }

  getMonthlySummary(): MonthlySummary[] {
    const grouped: Record<string, Transaction[]> = {};
    for (const t of this.transactions) {
      const month = t.date.substring(0, 7); // "YYYY-MM"
      if (!grouped[month]) grouped[month] = [];
      grouped[month].push(t);
    }

    return Object.entries(grouped)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([month, txns]) => {
        const income = txns.filter(t => t.isIncome()).reduce((s, t) => s + t.amount, 0);
        const expense = txns.filter(t => t.isExpense()).reduce((s, t) => s + t.amount, 0);

        // Find top expense category
        const expMap: Partial<Record<string, number>> = {};
        txns.filter(t => t.isExpense()).forEach(t => {
          expMap[t.category] = (expMap[t.category] ?? 0) + t.amount;
        });
        const topExpenseCategory = Object.entries(expMap)
          .sort(([, a], [, b]) => (b ?? 0) - (a ?? 0))[0]?.[0];

        return { month, totalIncome: income, totalExpense: expense, balance: income - expense, topExpenseCategory };
      });
  }

  getCategoryBreakdown(): Record<string, number> {
    const breakdown: Record<string, number> = {};
    this.transactions
      .filter(t => t.isExpense())
      .forEach(t => {
        breakdown[t.category] = (breakdown[t.category] ?? 0) + t.amount;
      });
    return breakdown;
  }
}