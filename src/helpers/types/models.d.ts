interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  companyName: string;
  businessEmail: string;
  companyType: CompanyType;
  country: string; // English country name, e.g. "Armenia"
  companyRegistrationNumber: string;
  city: string;
  streetAddress: string;
  postalCode?: string; // omitted when not given
  password: string;
  confirmPassword: string;
}

interface VerifyOtpPayload {
  email: string;
  otp: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// A session: login, verify-otp and accept-invitation all answer with this
interface LoginResponse extends AuthTokens {
  message?: string;
  user?: User; // not sent by the current API; GET /profile fills the user in
  companyType?: CompanyType;
  role?: AccountRole;
}

// POST /auth/login for an invited member using the temporary password: no session yet.
// Send `invitationToken` with their own password to POST /auth/accept-invitation.
interface PasswordChangeRequiredResponse {
  passwordChangeRequired: true;
  invitationToken: string;
  companyType: CompanyType;
  role: MemberRole;
}

type LoginResult = LoginResponse | PasswordChangeRequiredResponse;

// Backend error body: `{ error: "Invalid credentials" }` or, for validation, `{ error: [...] }`.
interface ApiError {
  status?: number;
  error: string | string[];
}

interface ResetPasswordPayload {
  resetToken: string;
  password: string;
  confirmPassword: string;
}

interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

// PATCH /profile/changePassword — every other device's tokens stop working
interface ChangePasswordResponse extends AuthTokens {
  message: string;
}

// PUT /profile — company name, email, type and country can't be changed here
interface UpdateProfilePayload {
  companyDescription?: string;
  companyAddress?: string;
  phoneNumber?: string;
  whatssAppNumber?: string;
  viberNumber?: string;
}

// A resolved place, in the shape the API takes for cargo pickUp/delivery
interface PlaceLocation {
  lat: number;
  lng: number;
  place_id: string;
  address: string;
}

// PUT /cargo/{id}: only the fields that change. `trip` is never sent (400)
type EditCargoPayload = Partial<AddCargoPayload>;

// POST /cargo — `comodity` is spelled as the API expects; price is always USD (no currency field)
interface AddCargoPayload {
  pickUp: PlaceLocation;
  delivery: PlaceLocation;
  shipmentType: "FTL" | "LTL";
  pickUpDate: string; // ISO date-time
  volume: number;
  weight: number;
  truckType:
    | "Dump"
    | "Van"
    | "Box Truck"
    | "Refrigerated"
    | "Flatbed"
    | "Tanker"
    | "Isoterm";
  price?: number;
  comodity?: string;
  comment?: string;
}

// POST /truck: a carrier's free truck. The API is not built yet; this is the
// contract the backend builds from (see TRUCK_API.md). Price is USD like cargo
interface AddTruckPayload {
  from: PlaceLocation; // where the truck is free
  destinations?: PlaceLocation[]; // where it wants to go (1–5); left out = any direction
  availableFrom: string; // calendar date the truck is free from, "YYYY-MM-DD"
  truckType: AddCargoPayload["truckType"];
  shipmentType: "FTL" | "LTL"; // FTL = the whole truck is free, LTL = part of it
  weight: number; // free capacity, kg
  volume: number; // free capacity, m³
  price?: number;
  comment?: string;
}

// active: on the Carriers board; expired: taken off it some days after availableFrom
type TruckStatus = "active" | "expired";

// One point of a truck post: where it is (From) or a destination (To, in `order`)
interface TruckLocation {
  type: "From" | "To";
  order?: number; // To only: 1, 2, … in the order the carrier added them
  distance?: number | null; // To only: km from the From point
  place_id: string;
  address: string;
  settlement?: string | null;
  countryCode?: string | null;
  lat?: number;
  lng?: number;
}

// One truck post in GET /truck/my-trucks (and, with `company`, GET /truck/board).
// The API isn't built yet: shape per TRUCK_API.md, mocked in features/truck/mock.ts
interface Truck {
  id: string;
  availableFrom: string; // "YYYY-MM-DD"
  truckType: AddCargoPayload["truckType"];
  shipmentType: "FTL" | "LTL";
  weight: number;
  volume: number;
  price: string | null; // decimal string like cargo ("2500.00")
  comment?: string | null;
  status: TruckStatus;
  createdByMemberId: string | null;
  createdAt: string;
  updatedAt?: string | null;
  Locations: TruckLocation[];
  company?: CargoCompany;
}

// A pickup or delivery point as GET /cargo/board returns it — coordinates may be missing
interface CargoLocation {
  id?: string;
  type: "PickUp" | "Delivery";
  place_id: string;
  address: string;
  // Localized by the server (lang-x) once it sends them on the board; null until it knows the place
  settlement?: string | null;
  countryCode?: string | null;
  lat?: number;
  lng?: number;
}

// The company that posted a cargo; `id` is null for a load the platform itself posted
interface CargoCompany {
  id: string | null;
  companyName: string;
}

// One shipment on the board. Price comes as a decimal string ("400.00"), always USD
interface Cargo {
  id: string;
  shipmentType?: string;
  pickUpDate: string; // ISO date-time
  volume: number; // m³
  weight: number; // kg
  truckType: string;
  price?: string | number | null;
  comodity?: string;
  comment?: string;
  createdAt: string;
  updatedAt?: string | null; // set on edit; the age counts from it
  Locations: CargoLocation[];
  company?: CargoCompany;
  isPlatformLoad?: boolean;
  // Road km, one decimal; null until the server has computed the route
  distance?: number | null;
}

// Load status as the API sends it (GET /cargo/my-cargos). `freeze`: still
// active 30 days after posting with the pickup date passed, so the server
// took it off the board
type CargoStatus =
  | "active"
  | "covered"
  | "picked up"
  | "in transit"
  | "delivered"
  | "awaiting payment"
  | "cancelled"
  | "completed"
  | "freeze";

// GET /cargo/my-cargos item: a board item plus `status`, without `company` and
// `isPlatformLoad` (always the caller's own load)
interface MyCargo extends Cargo {
  status: CargoStatus;
}

// Rating summary sent with a company profile (mock data on the server for now)
interface CompanyRating {
  average: number | null; // 1–5, one decimal; null with no review
  count: number;
}

// A review a company received (mock data on the server for now)
interface CompanyReview {
  id: string;
  rating: number; // 1–5
  text: string | null;
  createdAt: string; // ISO datetime
  author?: { id: string | null; companyName: string };
}

// GET /user/{userId}: another company's public profile. Field spellings
// (`whatssAppNumber`) match the API as-is
interface CompanyProfile {
  id: string;
  companyName: string;
  businessEmail?: string | null;
  companyType: CompanyType;
  phoneNumber?: string | null;
  docket?: number | null;
  country?: string | null;
  city?: string | null;
  streetAddress?: string | null;
  whatssAppNumber?: string | null;
  viberNumber?: string | null;
  // cash: pays at once. debt: pays `paymentTimeType` days after delivery
  paymentType?: "cash" | "debt" | null;
  paymentTimeType?: number | null;
  companyDescription?: string | null;
  userIsActive?: boolean; // approved by an admin
  isFavorite?: boolean; // in the signed-in person's own list
  isBlock?: boolean; // our company blocked it
  // Customer / combo only (left out for a carrier): the 3 newest, board-shaped
  activeLoads?: Cargo[];
  activeLoadsCount?: number;
  rating?: CompanyRating;
  reviews?: CompanyReview[]; // the 3 newest
}

// GET /company/search item: a short summary, the rest is in GET /user/{userId}.
// Only approved companies of the types we work with; never our own
interface CompanySearchResult {
  id: string;
  companyName: string;
  companyType: CompanyType;
  reviewsCount: number;
  isBlockedByMe: boolean; // `isBlock` on the profile
}

// GET /company/blocked item: a short summary and when our company blocked it.
// One list for the whole company
interface BlockedCompany {
  id: string;
  companyName: string;
  companyType: CompanyType;
  rating: CompanyRating;
  blockedAt: string; // ISO datetime
}

// GET /company/favorites item: the company's public data, whose list the mark
// is in and when. Per person: the business account and admins get every list
// of our company (a company in two lists comes twice), a dispatcher its own
interface FavoriteCompany {
  id: string;
  companyName: string;
  companyType?: CompanyType;
  docket?: number;
  city?: string | null;
  country?: string | null;
  favoritedAt: string; // ISO datetime
  addedBy?: {
    memberId: string | null; // null for the business account
    fullName: string;
    role: AccountRole;
  };
}

// GET /cargo/favorites item: a board item plus where the load is now and whose
// list the mark is in. A favorite stays after the load leaves the board, so
// only `status: "active"` loads can still be taken
interface FavoriteCargo extends Cargo {
  status: CargoStatus;
  favoritedAt: string; // ISO datetime
  addedBy?: {
    memberId: string | null; // null for the business account
    fullName: string;
    role: AccountRole;
  };
}

// GET /cargo/favorites query. `addedBy`: `business` or a member id; missing =
// every list of the company for the business account and admins
interface FavoriteCargosParams {
  page: number;
  limit: number;
  addedBy?: string;
}

// GET /cargo/my-cargos query
interface MyCargosParams {
  page: number;
  limit: number;
  status?: CargoStatus;
}

// GET /cargo/board query — radius is in km; currency narrows minPrice/maxPrice
interface CargoBoardFilters {
  fromFavorite?: boolean;
  pickupLat?: number;
  pickupLng?: number;
  pickupRadius?: number;
  deliveryLat?: number;
  deliveryLng?: number;
  deliveryRadius?: number;
  truckType?: string;
  shipmentType?: string;
  minPrice?: number;
  maxPrice?: number;
  currency?: string;
  minWeight?: number;
  maxWeight?: number;
  minVolume?: number;
  maxVolume?: number;
}

// What the filter sheet edits; ranges are [min, max]
interface BoardFilterValues {
  pickup?: PlaceLocation;
  pickupRadius: number; // km
  delivery?: PlaceLocation;
  deliveryRadius: number; // km
  truckType: string; // "" = any
  shipmentType: string; // "" = any
  price: [number, number];
  weight: [number, number];
  volume: [number, number];
}

// A filter saved from the filter sheet, shown as a chip above the Board
interface SavedFilter {
  id: string;
  createdAt: string;
  values: BoardFilterValues;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

// GET /legal/{key} — public, no sign-in. `body` is sanitized HTML and may be empty
type LegalKey = "terms" | "privacy" | "about";

interface LegalDocument {
  key: LegalKey;
  body: string;
}

// Company name, registration number and country change only through a reviewed request
type CompanyChangeField = "NAME" | "REGISTRATION_NUMBER" | "COUNTRY";

// WAITING_FOR_USER = the team emailed a question (see `question`)
type CompanyChangeStatus = "NEW" | "IN_REVIEW" | "WAITING_FOR_USER";

interface CompanyChangeRequest {
  ticketNumber: string;
  status: CompanyChangeStatus;
  question?: string | null;
  comment?: string | null;
  createdAt: string;
  changes: {
    field: CompanyChangeField;
    currentValue?: string | null;
    requestedValue: string;
  }[];
}

// POST /company-change-requests — at least one of companyName, companyRegistrationNumber, country
interface CreateCompanyChangePayload {
  companyName?: string;
  companyRegistrationNumber?: string;
  country?: string; // English country name, e.g. "Armenia"
  comment?: string;
}

// One end of a load as GET /cargo/{id} returns it. settlement/region/country are filled in
// by the server from the coordinates (null until it knows the place)
interface CargoDetailsPoint {
  lat: number;
  lng: number;
  address: string;
  settlement?: string | null;
  region?: string | null;
  country?: string | null;
  countryCode?: string | null;
}

interface CargoDetailsCompany {
  id: string | null; // null for a platform load
  companyName: string;
  companyType?: "customer" | "carrier" | "combo" | null;
  phoneNumber?: string | null;
  businessEmail?: string | null;
  whatsAppNumber?: string | null;
  viberNumber?: string | null;
  country?: string | null;
  city?: string | null;
}

// The team member who posted the load: the person to contact
interface CargoPostedBy {
  id: string;
  fullName: string;
  role: MemberRole;
  phoneNumber?: string | null;
  email?: string | null;
}

// GET /cargo/{id}. `company` and `postedBy` are left out until the viewer's account is approved
interface CargoDetails {
  id: string;
  shipmentNumber?: number;
  isMine: boolean;
  isFavorite: boolean;
  isPlatformLoad: boolean;
  shipmentType: string;
  truckType: string;
  pickUpDate: string;
  weight: number;
  volume: number;
  price?: string | number | null; // a decimal string, e.g. "3900.00"
  currency?: string | null;
  comodity?: string | null;
  comment?: string | null;
  createdAt: string;
  updatedAt?: string | null; // set on edit; the age counts from it
  pickUp: CargoDetailsPoint | null;
  delivery: CargoDetailsPoint | null;
  // null until computed, or when there's no road; geometry is a precision-6 polyline
  route: { distanceM: number; durationS: number; geometry: string | null } | null;
  company?: CargoDetailsCompany;
  postedBy?: CargoPostedBy | null;
  review?: { rating: number | null; count: number };
}
