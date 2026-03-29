import inquirer from "inquirer";
import { TransactionService } from "../services/TransactionService";
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, TransactionType } from "../models/Transaction";
import { formatTransaction, formatCurrency, printSummary, printMonthlySummary } from "../utils/formatter";
import { validateAmount, validateDescription } from "../utils/validators";

export async function mainMenu(service: TransactionService): Promise<void> {
  console.clear();
  console.log("💰  Personal Finance Tracker\n");
  const balance = service.getBalance();
  const color = balance >= 0 ? "\x1b[32m" : "\x1b[31m";
  console.log(`  Balance: ${color}${formatCurrency(balance)}\x1b[0m\n`);

  const { action } = await inquirer.prompt([{
    type: "list",
    name: "action",
    message: "What would you like to do?",
    choices: [
      { name: "➕  Add Transaction", value: "add" },
      { name: "📋  View All Transactions", value: "view" },
      { name: "🔍  Filter Transactions", value: "filter" },
      { name: "📊  Summary & Stats", value: "summary" },
      { name: "📅  Monthly Report", value: "monthly" },
      { name: "🗑️   Delete Transaction", value: "delete" },
      { name: "🚪  Exit", value: "exit" },
    ],
  }]);

  switch (action) {
    case "add":     await addTransaction(service); break;
    case "view":    await viewTransactions(service); break;
    case "filter":  await filterTransactions(service); break;
    case "summary": await showSummary(service); break;
    case "monthly": await showMonthly(service); break;
    case "delete":  await deleteTransaction(service); break;
    case "exit":
      console.log("\n👋 Goodbye!\n");
      process.exit(0);
  }

  await mainMenu(service);
}

async function addTransaction(service: TransactionService): Promise<void> {
  const { type } = await inquirer.prompt([{
    type: "list", name: "type", message: "Transaction type:",
    choices: [
      { name: "💰 Income", value: "income" },
      { name: "💸 Expense", value: "expense" },
    ],
  }]);

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const answers = await inquirer.prompt([
    { type: "list", name: "category", message: "Category:", choices: categories },
    { type: "input", name: "amount", message: "Amount (₹):", validate: validateAmount },
    { type: "input", name: "description", message: "Description:", validate: validateDescription },
    {
      type: "input", name: "date", message: "Date (YYYY-MM-DD):",
      default: new Date().toISOString().split("T")[0],
    },
  ]);

  const txn = service.add({
    type: type as TransactionType,
    category: answers.category,
    amount: parseFloat(answers.amount),
    description: answers.description.trim(),
    date: answers.date,
  });

  console.log(`\n✅ Added: ${txn.getFormattedAmount()} — ${txn.description}\n`);
  await pause();
}

async function viewTransactions(service: TransactionService): Promise<void> {
  const txns = service.getAll();
  console.log(`\n📋 All Transactions (${txns.length})\n`);
  if (txns.length === 0) {
    console.log("  No transactions yet.\n");
  } else {
    txns.forEach(t => console.log("  " + formatTransaction(t)));
    console.log();
  }
  await pause();
}

async function filterTransactions(service: TransactionService): Promise<void> {
  const { filterType } = await inquirer.prompt([{
    type: "list", name: "filterType", message: "Filter by:",
    choices: [
      { name: "Type (Income / Expense)", value: "type" },
      { name: "Category", value: "category" },
      { name: "Date Range", value: "date" },
    ],
  }]);

  let results;

  if (filterType === "type") {
    const { type } = await inquirer.prompt([{
      type: "list", name: "type", message: "Type:",
      choices: ["income", "expense"],
    }]);
    results = service.filter({ type });
  } else if (filterType === "category") {
    const { category } = await inquirer.prompt([{
      type: "list", name: "category", message: "Category:",
      choices: [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES],
    }]);
    results = service.filter({ category });
  } else {
    const { startDate, endDate } = await inquirer.prompt([
      { type: "input", name: "startDate", message: "Start date (YYYY-MM-DD):" },
      { type: "input", name: "endDate", message: "End date (YYYY-MM-DD):" },
    ]);
    results = service.filter({ startDate, endDate });
  }

  console.log(`\n🔍 ${results.length} result(s) found\n`);
  results.forEach(t => console.log("  " + formatTransaction(t)));
  console.log();
  await pause();
}

async function showSummary(service: TransactionService): Promise<void> {
  printSummary(service.getTotalIncome(), service.getTotalExpense(), service.getBalance());

  const breakdown = service.getCategoryBreakdown();
  const entries = Object.entries(breakdown).sort(([, a], [, b]) => b - a);

  if (entries.length > 0) {
    const max = entries[0][1];
    console.log("📊 Expense Breakdown:\n");
    entries.forEach(([cat, amt]) => {
      const bar = "█".repeat(Math.max(1, Math.round((amt / max) * 20)));
      console.log(`  ${cat.padEnd(15)} ${formatCurrency(amt).padEnd(12)} ${bar}`);
    });
    console.log();
  }

  await pause();
}

async function showMonthly(service: TransactionService): Promise<void> {
  printMonthlySummary(service.getMonthlySummary());
  await pause();
}

async function deleteTransaction(service: TransactionService): Promise<void> {
  const txns = service.getAll().slice(0, 20);
  if (txns.length === 0) {
    console.log("\n📭 No transactions to delete.\n");
    await pause();
    return;
  }

  const { id } = await inquirer.prompt([{
    type: "list", name: "id", message: "Select transaction to delete:",
    choices: txns.map(t => ({ name: formatTransaction(t), value: t.id })),
  }]);

  const { confirm } = await inquirer.prompt([{
    type: "confirm", name: "confirm", message: "Are you sure?", default: false,
  }]);

  if (confirm) {
    service.delete(id);
    console.log("\n✅ Transaction deleted.\n");
    await pause();
  }
}

async function pause(): Promise<void> {
  await inquirer.prompt([{ type: "input", name: "_", message: "Press Enter to continue..." }]);
}