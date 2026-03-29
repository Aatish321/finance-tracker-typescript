import fs from "fs";
import path from "path";
import { ITransaction } from "../models/Transaction";

const DATA_FILE = path.join(__dirname, "../../data/transactions.json");

export class StorageService {
  static load(): ITransaction[] {
    try {
      if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify([]));
        return [];
      }
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(raw) as ITransaction[];
    } catch (err) {
      console.error("⚠️ Error loading data:", err);
      return [];
    }
  }

  static save(transactions: ITransaction[]): void {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(transactions, null, 2));
    } catch (err) {
      console.error("⚠️ Error saving data:", err);
    }
  }
}