import { Transaction } from "../models/Transaction";
import { MonthlySummary } from "../services/TransactionService";

export function formatCurrency(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

export function formatTransaction(t: Transaction): string {
  const date = new Date(t.date).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });
  const amount = t.getFormattedAmount().padEnd(14);
  const category = t.category.padEnd(15);
  const desc = t.description.substring(0, 28);
  return `[${t.id.slice(-6)}] ${date}  ${amount}  ${category}  ${desc}`;
}

export function printSummary(income: number, expense: number, balance: number): void {
  const balanceColor = balance >= 0 ? "\x1b[32m" : "\x1b[31m"; // green or red
  const reset = "\x1b[0m";
  console.log("\n" + "─".repeat(45));
  console.log(`  💰 Total Income:   ${formatCurrency(income)}`);
  console.log(`  💸 Total Expense:  ${formatCurrency(expense)}`);
  console.log(`  🏦 Balance:        ${balanceColor}${formatCurrency(balance)}${reset}`);
  console.log("─".repeat(45) + "\n");
}

export function printMonthlySummary(summaries: MonthlySummary[]): void {
  if (summaries.length === 0) {
    console.log("\n📭 No data yet.\n");
    return;
  }
  console.log("\n📅 Monthly Report\n" + "═".repeat(50));
  for (const s of summaries) {
    console.log(`\n  📆 ${s.month}`);
    console.log(`     Income:      ${formatCurrency(s.totalIncome)}`);
    console.log(`     Expense:     ${formatCurrency(s.totalExpense)}`);
    console.log(`     Balance:     ${formatCurrency(s.balance)}`);
    if (s.topExpenseCategory) {
      console.log(`     Top Spend:   ${s.topExpenseCategory}`);
    }
  }
  console.log("\n" + "═".repeat(50));
}