import { parse } from "csv-parse/sync";
import fs from "node:fs/promises";

export type Port = {
  country_code: string;
  country_name: string;
  port_name: string;
  port_type: string;
  port_code: string;
};

const file = await fs.readFile("country and port data.csv", "utf-8");
const records = parse<Port>(file, { columns: true });

fs.writeFile("ports.json", JSON.stringify(records));
