import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure folder
const dataFolder = path.join(__dirname, "data");
fs.mkdirSync(dataFolder, { recursive: true });

const scheduleFilePath = path.join(dataFolder, "schedule.json");

// Initialize file with opening bracket
fs.writeFileSync(scheduleFilePath, "[\n");

// Create append stream
const stream = fs.createWriteStream(scheduleFilePath, { flags: "a" });

let isFirst = true;

export function writeJsonItem(item: any) {
  const json = JSON.stringify(item, null, 2);

  if (!isFirst) {
    stream.write(",\n");
  }

  stream.write(json);
  isFirst = false;
}

export function finalizeJsonFile() {
  stream.write("\n]");
  stream.end();
}
