import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type PortSchedule = {
  CountryCode: string;
  PortCode: string;
  DistrictCode: string | null;
  PortName: string;
  PortDisplayName: string;
  PortUrl: string;

  VesselId: string;
  VesselName: string;
  VesselUrl: string;

  VoyageReference: string;
  VoyageReferenceUrl: string;

  LocalReference: string;

  ServiceCode: string;
  ServiceName: string;
  ServiceUrl: string;

  IsFlyerDisplayed: boolean;

  ETA: string; // ISO datetime string
  ETD: string; // ISO datetime string

  TerminalCode: string;
  TerminalName: string;
  TerminalUrl: string;

  CutOffDate: string; // ISO datetime string
  CustomCutOffDate: string; // ISO datetime string
  SiCutOffDate: string; // ISO datetime string
  SpecialBookingCutOffDate: string; // ISO datetime string
  StandardBookingCutOffDate: string; // ISO datetime string
  VGMCutOffDate: string; // ISO datetime string
  DgdCutOffDate: string; // ISO datetime string

  POLDescription: string | null;
  IsShipments: boolean;
};

// Get the current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure the data folder exists
const dataFolder = path.join(__dirname, "data");
fs.mkdirSync(dataFolder, { recursive: true });

const createFileAndWriteHeader = (
  filePath: string,
  headerColumns: string[],
) => {
  //clear file at start
  fs.writeFileSync(filePath, "");

  //create write stream
  const stream = fs.createWriteStream(filePath, { flags: "a" });
  if (!fs.existsSync(filePath) || fs.statSync(filePath).size === 0) {
    const header = headerColumns.join(",");
    stream.write(header + "\n");
  }
  return stream;
};

const addRowsToCsvFile = (stream: fs.WriteStream, rows: string[][]) => {
  let data = "";
  rows.forEach((row) => {
    const formattedRow = row.map((value) => `"${value}"`).join(",");
    data += formattedRow + "\n";
  });
  stream.write(data);
};

const scheduleFilePath = path.join(dataFolder, "schedule.csv");

const portScheduleKeys: (keyof PortSchedule)[] = [
  "CountryCode",
  "PortCode",
  "DistrictCode",
  "PortName",
  "PortDisplayName",
  "PortUrl",
  "VesselId",
  "VesselName",
  "VesselUrl",
  "VoyageReference",
  "VoyageReferenceUrl",
  "LocalReference",
  "ServiceCode",
  "ServiceName",
  "ServiceUrl",
  "IsFlyerDisplayed",
  "ETA",
  "ETD",
  "TerminalCode",
  "TerminalName",
  "TerminalUrl",
  "CutOffDate",
  "CustomCutOffDate",
  "SiCutOffDate",
  "SpecialBookingCutOffDate",
  "StandardBookingCutOffDate",
  "VGMCutOffDate",
  "DgdCutOffDate",
  "POLDescription",
  "IsShipments",
];

const scheduleStream = createFileAndWriteHeader(
  scheduleFilePath,
  portScheduleKeys,
);

export const writeToScheduleCsvFile = (schedule?: PortSchedule[] | null) => {
  if (!schedule || schedule.length === 0) return;

  console.log(`Writing ${schedule.length} entries to Schedule CSV.`);

  const rows: string[][] = [];

  schedule.forEach((entry: PortSchedule) => {
    rows.push([
      entry.CountryCode,
      entry.PortCode,
      entry.DistrictCode ?? "",
      entry.PortName,
      entry.PortDisplayName,
      entry.PortUrl,

      entry.VesselId,
      entry.VesselName,
      entry.VesselUrl,

      entry.VoyageReference,
      entry.VoyageReferenceUrl,

      entry.LocalReference,

      entry.ServiceCode,
      entry.ServiceName,
      entry.ServiceUrl,

      String(entry.IsFlyerDisplayed),

      entry.ETA,
      entry.ETD,

      entry.TerminalCode,
      entry.TerminalName,
      entry.TerminalUrl,

      entry.CutOffDate,
      entry.CustomCutOffDate,
      entry.SiCutOffDate,
      entry.SpecialBookingCutOffDate,
      entry.StandardBookingCutOffDate,
      entry.VGMCutOffDate,
      entry.DgdCutOffDate,

      entry.POLDescription ?? "",
      String(entry.IsShipments),
    ]);
  });

  addRowsToCsvFile(scheduleStream, rows);
};
