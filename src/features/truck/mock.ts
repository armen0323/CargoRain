// Mock truck posts until GET /truck/my-trucks exists (TRUCK_API.md). Three
// variants, so every card state shows:
// 1. several destinations, priced, whole truck, active
// 2. any direction (no destinations), negotiable, part of the truck, active
// 3. one destination, priced, expired
// Dates are relative to now, so ages and "free from" always look current.

const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * 3_600_000).toISOString();

// A local calendar day `days` from today, "YYYY-MM-DD"
const dayFromToday = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

export const mockMyTrucks = (): Truck[] => [
  {
    id: "7f1c2a9e-1b4d-4c1e-9a51-0d2f6b3e8a01",
    availableFrom: dayFromToday(2),
    truckType: "Van",
    shipmentType: "FTL",
    weight: 20000,
    volume: 82,
    price: "2500.00",
    comment: "Tail lift, 33 pallets",
    status: "active",
    createdByMemberId: null,
    createdAt: hoursAgo(0.5),
    updatedAt: null,
    Locations: [
      {
        type: "From",
        place_id: "osm:node:123456",
        address: "Yerevan, Armenia",
        settlement: "Yerevan",
        countryCode: "AM",
        lat: 40.1792,
        lng: 44.4991,
      },
      {
        type: "To",
        order: 1,
        distance: 2200,
        place_id: "osm:node:1686293227",
        address: "Moscow, Russia",
        settlement: "Moscow",
        countryCode: "RU",
        lat: 55.7558,
        lng: 37.6173,
      },
      {
        type: "To",
        order: 2,
        distance: 1950,
        place_id: "osm:node:26162465",
        address: "Minsk, Belarus",
        settlement: "Minsk",
        countryCode: "BY",
        lat: 53.9006,
        lng: 27.559,
      },
      {
        type: "To",
        order: 3,
        distance: 2400,
        place_id: "osm:node:27503892",
        address: "Saint Petersburg, Russia",
        settlement: "Saint Petersburg",
        countryCode: "RU",
        lat: 59.9311,
        lng: 30.3609,
      },
    ],
  },
  {
    id: "3b8e5d47-6a2f-4f0b-8c3d-2e9a1f7c5b02",
    availableFrom: dayFromToday(0),
    truckType: "Refrigerated",
    shipmentType: "LTL",
    weight: 6000,
    volume: 30,
    price: null,
    comment: null,
    status: "active",
    createdByMemberId: null,
    createdAt: hoursAgo(3),
    updatedAt: null,
    Locations: [
      {
        type: "From",
        place_id: "osm:node:26025537",
        address: "Tbilisi, Georgia",
        settlement: "Tbilisi",
        countryCode: "GE",
        lat: 41.7151,
        lng: 44.8271,
      },
    ],
  },
  {
    id: "c42d9f13-8e7a-4b65-a1f0-5d3c2b9e7f03",
    availableFrom: dayFromToday(-9),
    truckType: "Flatbed",
    shipmentType: "FTL",
    weight: 22000,
    volume: 60,
    price: "800.00",
    comment: "Straps and tarp on board",
    status: "expired",
    createdByMemberId: null,
    createdAt: hoursAgo(24 * 10),
    updatedAt: null,
    Locations: [
      {
        type: "From",
        place_id: "osm:node:268253717",
        address: "Gyumri, Armenia",
        settlement: "Gyumri",
        countryCode: "AM",
        lat: 40.7894,
        lng: 43.8475,
      },
      {
        type: "To",
        order: 1,
        distance: 170,
        place_id: "osm:node:26025537",
        address: "Tbilisi, Georgia",
        settlement: "Tbilisi",
        countryCode: "GE",
        lat: 41.7151,
        lng: 44.8271,
      },
    ],
  },
];

// Mock Carriers board until GET /truck/board exists: the same three variants,
// all active (the board lists only active trucks), each from another company.
// Company ids are placeholders, so the name isn't a profile link yet
const boardCompanies: CargoCompany[] = [
  { id: "mock-company-1", companyName: "Ararat Trans" },
  { id: "mock-company-2", companyName: "Kavkaz Logistics" },
  { id: "mock-company-3", companyName: "Shirak Cargo" },
];

export const mockBoardTrucks = (): Truck[] =>
  mockMyTrucks().map((truck, index) => ({
    ...truck,
    id: `board-${truck.id}`,
    status: "active",
    // The expired variant gets a current date and age to be on the board
    ...(truck.status === "expired"
      ? { availableFrom: dayFromToday(1), createdAt: hoursAgo(26) }
      : {}),
    company: boardCompanies[index],
  }));
