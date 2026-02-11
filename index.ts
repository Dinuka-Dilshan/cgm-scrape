import pLimit from "p-limit";
import { chromium } from "playwright";
import { PortSchedule, writeToScheduleCsvFile } from "./csv";
import { Port } from "./ports-to-json";
import ports from "./ports.json" with { type: "json" };

const browser = await chromium.connectOverCDP("http://localhost:9222");

const context = browser.contexts()[0];

const limit = pLimit(1);

const fetchSchedule = async (port: Port) => {
  const page = await context.newPage();
  try {
    const params = new URLSearchParams();

    params.set("countryCode", port.country_code);
    params.set("portCode", port.port_code);
    params.set("delayFrom", "1");
    params.set("delayTo", "30");
    params.set("isDeparture", "True");

    const url =
      "https://www.cma-cgm.com/ebusiness/schedules/port/get-port-schedules?" +
      params.toString();

    await page.goto(url, {
      waitUntil: "networkidle",
      timeout: 60000,
    });

    const text = await page.locator("body").innerText();
    const schedules = JSON.parse(text) as PortSchedule[];
    writeToScheduleCsvFile(schedules);
    await new Promise((resolve) => setTimeout(resolve, 1500));
  } catch (error) {
    console.error(error);
  } finally {
    await page.close();
  }
};

await Promise.allSettled(
  (ports as Port[]).map((port) => limit(fetchSchedule, port)),
);
