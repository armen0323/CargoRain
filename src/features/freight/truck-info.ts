import type { TruckType } from "@/consts";

type Range = readonly [min: number, max: number];
export type LoadingWay = "rear" | "side" | "top" | "ramp" | "hose" | "crane";

export interface TruckInfo {
  // Texts: load.truckInfo.types.<key>.overview / goodFor / insteadIf
  key: string;
  photo: string; // in /public
  // Most of the licences require the author, licence and a link next to the photo
  // (the full list is in public/truck-types/CREDITS.md)
  credit: { author: string; license: string; url: string };
  // Typical ranges across Europe and the Caucasus, not limits
  payloadKg: Range;
  volumeM3?: Range;
  pallets?: Range;
  lengthM?: Range;
  cars?: Range;
  loading: readonly LoadingWay[];
}

// What the info dialog in the truck type list shows for each type
export const TRUCK_INFO: Record<TruckType, TruckInfo> = {
  "Box Truck": {
    key: "boxTruck",
    photo: "/truck-types/tent.jpg",
    credit: {
      author: "High Contrast",
      license: "CC BY 3.0 de",
      url: "https://commons.wikimedia.org/wiki/File:DAF_XF_105.410_truck.jpg",
    },
    payloadKg: [20000, 24000],
    volumeM3: [82, 92],
    pallets: [33, 33],
    loading: ["rear", "side", "top"],
  },
  Van: {
    key: "van",
    photo: "/truck-types/box-van.jpg",
    credit: {
      author: "Elise240SX",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:2024_Isuzu_NPR-HD_Box_Truck_in_Mineral_White,_front_left,_2026-05-09.jpg",
    },
    payloadKg: [1500, 10000],
    volumeM3: [15, 55],
    pallets: [4, 18],
    loading: ["rear"],
  },
  "All Metal": {
    key: "allMetal",
    photo: "/truck-types/all-metal.jpg",
    credit: {
      author: "M 93",
      license: "CC BY-SA 3.0 de",
      url: "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_Kastenwagen_313_CDI_(W_906,_Facelift)_%E2%80%93_Frontansicht,_8._September_2013,_B%C3%B6sensell.jpg",
    },
    payloadKg: [800, 1500],
    volumeM3: [6, 17],
    pallets: [2, 5],
    loading: ["rear", "side"],
  },
  Container: {
    key: "container",
    photo: "/truck-types/container.jpg",
    credit: {
      author: "Lokseng01",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:A_Volvo_FM_truck_carrying_a_container_at_Taichung.jpg",
    },
    payloadKg: [20000, 27000],
    volumeM3: [33, 76],
    pallets: [11, 25],
    loading: ["rear"],
  },
  Isoterm: {
    key: "isoterm",
    photo: "/truck-types/isoterm.jpg",
    credit: {
      author: "Rundvald",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Chereau-semiremorque-byRundvald.jpg",
    },
    payloadKg: [18000, 22000],
    volumeM3: [80, 90],
    pallets: [33, 33],
    loading: ["rear"],
  },
  Refrigerated: {
    key: "refrigerated",
    photo: "/truck-types/refrigerated.jpg",
    credit: {
      author: "Alf van Beem",
      license: "Public domain",
      url: "https://commons.wikimedia.org/wiki/File:DAF_XF,_Velox_Trans_Europe_pic1.JPG",
    },
    payloadKg: [18000, 22000],
    volumeM3: [80, 90],
    pallets: [33, 33],
    loading: ["rear"],
  },
  "Multi Temp": {
    key: "multiTemp",
    photo: "/truck-types/multi-temp.jpg",
    credit: {
      author: "JOHN DICKINSON from Chorley, Lancashire, United Kingdom",
      license: "Public domain",
      url: "https://commons.wikimedia.org/wiki/File:34-365_Daf_Refrigerated_Truck_(50908071097).jpg",
    },
    payloadKg: [17000, 21000],
    volumeM3: [75, 88],
    pallets: [30, 33],
    loading: ["rear"],
  },
  Flatbed: {
    key: "flatbed",
    photo: "/truck-types/flatbed.jpg",
    credit: {
      author: "Lav Ulv",
      license: "CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Volvo_FH_500_Euro6_6X2_(FH4)2.jpg",
    },
    payloadKg: [20000, 27000],
    lengthM: [12, 13.6],
    loading: ["side", "top"],
  },
  "Open Top": {
    key: "openTop",
    photo: "/truck-types/open-top.jpg",
    credit: {
      author: "Glen Wallace",
      license: "CC BY-SA 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Richard_Fraser_Scania_R620.jpg",
    },
    payloadKg: [20000, 26000],
    volumeM3: [35, 90],
    loading: ["rear", "top"],
  },
  Dump: {
    key: "dump",
    photo: "/truck-types/dump.jpg",
    credit: {
      author: "High Contrast",
      license: "CC BY 3.0 de",
      url: "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Arocs_-_dump_truck_version_(1).JPG",
    },
    payloadKg: [10000, 27000],
    volumeM3: [8, 40],
    loading: ["top"],
  },
  Lowboy: {
    key: "lowboy",
    photo: "/truck-types/lowboy.jpg",
    credit: {
      author: "Yasintolu",
      license: "CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Extendable_3_Axle_Lowbed_-_Extendable_4_Axle_Lowbed_-_STU_TRAILERS_03.jpg",
    },
    payloadKg: [20000, 60000],
    lengthM: [9, 13],
    loading: ["ramp", "top"],
  },
  Extendable: {
    key: "extendable",
    photo: "/truck-types/extendable.jpg",
    credit: {
      author: "Yasintolu",
      license: "CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Extendable_3_Axle_Lowbed_-_Extendable_4_Axle_Lowbed_-_STU_TRAILERS_02.jpg",
    },
    payloadKg: [15000, 30000],
    lengthM: [13.6, 21],
    loading: ["side", "top"],
  },
  Tanker: {
    key: "tanker",
    photo: "/truck-types/tanker.jpg",
    credit: {
      author: "Grendelkhan",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Rotten_Robbie_tanker_truck_delivering_fuel.jpg",
    },
    payloadKg: [10000, 27000],
    volumeM3: [10, 38],
    loading: ["hose"],
  },
  "Car Carrier": {
    key: "carCarrier",
    photo: "/truck-types/car-carrier.jpg",
    credit: {
      author: "Billy McCrorie",
      license: "CC BY-SA 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Car_Transporter_at_Girvan_-_geograph.org.uk_-_8017087.jpg",
    },
    payloadKg: [10000, 20000],
    cars: [6, 10],
    loading: ["ramp"],
  },
  Grain: {
    key: "grain",
    photo: "/truck-types/grain.jpg",
    credit: {
      author: "Wikideas1",
      license: "CC0",
      url: "https://commons.wikimedia.org/wiki/File:Grain_hopper_trailer_01.jpg",
    },
    payloadKg: [20000, 27000],
    volumeM3: [30, 60],
    loading: ["top"],
  },
  Livestock: {
    key: "livestock",
    photo: "/truck-types/livestock.jpg",
    credit: {
      author: "NotrucksNolife from FRANCE",
      license: "CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Livestock_transport_Mercedes-Benz_Actros.jpg",
    },
    payloadKg: [8000, 20000],
    lengthM: [7, 13.6],
    loading: ["ramp"],
  },
  Timber: {
    key: "timber",
    photo: "/truck-types/timber.jpg",
    credit: {
      author: "Fir0002 at en.wikipedia",
      license: "CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:B_double_logging_truck_in_Australia.jpg",
    },
    payloadKg: [18000, 30000],
    volumeM3: [25, 50],
    loading: ["side", "top"],
  },
  Crane: {
    key: "crane",
    photo: "/truck-types/crane.jpg",
    credit: {
      author: "Retired electrician",
      license: "CC0",
      url: "https://commons.wikimedia.org/wiki/File:Moscow,_crane_loading_the_loader,_Mar_2026_04.jpg",
    },
    payloadKg: [5000, 15000],
    lengthM: [5, 8],
    loading: ["crane"],
  },
};
