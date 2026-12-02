// Fixed demo data for the UI kit page (shapes from helpers/types/models.d.ts).
// Dates are fixed so the page prerenders without reading the clock.

export const sampleCargo: Cargo = {
  id: "demo-1",
  shipmentType: "FTL",
  pickUpDate: "2026-12-08T09:00:00.000Z",
  volume: 82,
  weight: 20000,
  truckType: "Refrigerated",
  price: "1500.00",
  createdAt: "2026-12-01T09:00:00.000Z",
  distance: 750.4,
  Locations: [
    { type: "PickUp", place_id: "1", address: "Yerevan, Armenia", settlement: "Yerevan", countryCode: "AM" },
    { type: "Delivery", place_id: "2", address: "Tbilisi, Georgia", settlement: "Tbilisi", countryCode: "GE" },
  ],
  company: { id: "c-1", companyName: "Ararat Logistics LLC" },
};

export const sampleCargoNoPrice: Cargo = {
  ...sampleCargo,
  id: "demo-2",
  price: null,
  truckType: "Box Truck",
  volume: 24,
  weight: 4500,
  createdAt: "2026-11-30T08:00:00.000Z",
  distance: null,
  Locations: [
    { type: "PickUp", place_id: "3", address: "Gyumri, Shirak, Armenia", settlement: "Gyumri", countryCode: "AM" },
    { type: "Delivery", place_id: "4", address: "Moscow, Russia", settlement: "Moscow", countryCode: "RU" },
  ],
  company: undefined,
};

export const sampleTruck: Truck = {
  id: "t-1",
  availableFrom: "2026-12-05",
  truckType: "Flatbed",
  shipmentType: "LTL",
  weight: 12000,
  volume: 60,
  price: "2500.00",
  status: "active",
  createdByMemberId: null,
  createdAt: "2026-12-01T11:30:00.000Z",
  Locations: [
    { type: "From", place_id: "5", address: "Vanadzor, Armenia", settlement: "Vanadzor", countryCode: "AM" },
    { type: "To", order: 1, place_id: "6", address: "Batumi, Georgia", settlement: "Batumi", countryCode: "GE", distance: 410 },
    { type: "To", order: 2, place_id: "7", address: "Trabzon, Turkey", settlement: "Trabzon", countryCode: "TR", distance: 560 },
    { type: "To", order: 3, place_id: "8", address: "Istanbul, Turkey", settlement: "Istanbul", countryCode: "TR", distance: 1500 },
  ],
  company: { id: "c-2", companyName: "Sevan Trans" },
};

export const sampleReview: CompanyReview = {
  id: "r-1",
  rating: 4,
  text: "Picked up on time, paid within the agreed 30 days. Would work with them again.",
  createdAt: "2026-11-28T10:00:00.000Z",
  author: { id: "c-3", companyName: "Kotayk Freight" },
};
