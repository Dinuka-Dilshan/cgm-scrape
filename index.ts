import Bottleneck from "bottleneck";
import { finalizeJsonFile, writeJsonItem } from "./csv";
import { Port } from "./ports-to-json";
import ports from "./ports.json" with { type: "json" };

const portList = ports as Array<Port>;

const fromToPortPairs = portList.flatMap((fromPort, index) => {
  return portList.slice(index + 1).map((toPort) => ({
    from: fromPort.port_code,
    to: toPort.port_code,
  }));
});

type ScheduleResponse = {
  scheduleLines: Array<{
    sailInfo: Array<{
      vvd: string;
      vvdName: string;
      serviceLaneCode: string;
      serviceLaneName: string;
      serviceLaneLink: string;
      polYardCode: string;
      polLocationName: string;
      polCallPortSeq: string;
      polMaskFlag: string;
      departureDate: string;
      podYardCode: string;
      podLocationName: string;
      podCallPortSeq: string;
      podMaskFlag: string;
      arrivalDate: string;
      vsslName: string;
    }>;

    journeys: Array<{
      vesselName: string;
      serviceLane: string;
      transferMode: string;
      polYardCode: string;
      polLocationName: string;
      departureDate: string;
      podYardCode: string;
      podLocationName: string;
      berthingDate: string;
      transitTime: string;
      vesselCode: string;
      vesselDetailDisplay: string;
      serviceLaneLink: string;
      polYardDetailDisplay: string;
      polCode: string;
      polName: string;
      polCountryName: string;
      polYardName: string;
      podYardDetailDisplay: string;
      podCode: string;
      podName: string;
      podCountryName: string;
      podYardName: string;
      transitTimeInSeconds: string;
      vsslName: string;
    }>;

    transshipmentMethods: any[];

    porCode: string;
    porName: string;
    porDepartureDate: string;

    polCode: string;
    polName: string;
    polDepartureDate: string;
    polArrivalDate: string;

    podCode: string;
    podName: string;
    podArrivalDate: string;

    delCode: string;
    delName: string;
    delArrivalDate: string;

    trunkVvd: string;

    cct: string;
    cctDay: string;

    dct: string;
    dctDay: string;

    inlandCct: string;
    inlandCctDay: string;

    vgmCct: string;
    vgmCctDay: string;

    oceanTransitTime: string;
    oceanTransitTimeInSeconds: string;

    totalTransitTimeInSeconds: string;
    displayTransitDays: string;

    lastCyAvailableDate: string;
    lastCyAvailableDay: string;

    receiveTermCode: string;
    deliveryTermCode: string;

    polDepartureDateTime: string;
    polBerthingDateTime: string;

    routeOriginNodeCode: string;
    routeDestinationNodeCode: string;
    routeSequence: string;

    transshipmentType: string;
    totalTransshipment: number;

    polArrivalDateTime: string;

    nprdE2eId: string;

    totalTransitTime: string;
  }>;

  cargoNature: string;
};

export const getSchedule = async (props: {
  from: string;
  to?: string;
  fromDate?: string;
  toDate?: string;
}) => {
  const from = props.from;
  const to = props.to || "";
  const fromDate = props.fromDate || "";
  const toDate = props.toDate || "";

  const params = new URLSearchParams({
    porCode: from,
    delCode: to,
    rcvTermCode: "Y",
    deTermCode: "Y",
    tsFlag: "",
    fromDate: fromDate,
    toDate: toDate,
    polCode: "",
    podCode: "",
    polYardCode: "",
    podYardCode: "",
    cargoNature: "GP",
    searchType: "List",
  });

  const url =
    "https://ecomm.one-line.com/api/v1/schedule/point-to-point?" +
    params.toString();

  console.log(url);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json() as Promise<ScheduleResponse>;
};

const limiter = new Bottleneck({
  minTime: 333,
  maxConcurrent: 1,
});

const worker = async (port: { from: string; to: string }) => {
  const schedule = await getSchedule({
    from: port.from,
    to: port.to,
    fromDate: "2026-02-01",
    toDate: "2026-02-28",
  });
  if (schedule.scheduleLines.length === 0) {
    console.log(`No schedule found for ${port.from} to ${port.to}`);
    return;
  }
  writeJsonItem(schedule);
};

try {
  await Promise.allSettled(
    fromToPortPairs.map((port) => limiter.schedule(() => worker(port))),
  );
} catch (error) {
  console.error("Error processing port pairs:", error);
} finally {
  finalizeJsonFile();
}
