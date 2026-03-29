import { TransactionService } from "./services/TransactionService";
import { mainMenu } from "./cli/menu";

async function main(): Promise<void> {
  const service = new TransactionService();
  await mainMenu(service);
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});