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
  // The server didn't answer in time (no status either)
  isTimeout?: boolean;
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
  city?: string;
  streetAddress?: string;
  postalCode?: string; // "" clears it
  phoneNumber?: string;
  whatssAppNumber?: string;
  viberNumber?: string;
  paymentType?: PaymentType;
  paymentTimeType?: number; // days after delivery, 1–30; only with "debt"
}

// How a company pays carriers: cash = at once, debt = `paymentTimeType` days after delivery
type PaymentType = "cash" | "debt";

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
  truckType: "Dump" | "Van" | "Box Truck" | "Refrigerated" | "Flatbed" | "Tanker" | "Isoterm";
  price?: number;
  comodity?: string;
  comment?: string;
}

// The load types a truck post can take (POST /truck → shipmentType). Wider than a cargo's FTL / LTL
type TruckShipmentType = "FTL" | "LTL" | "FCL" | "LCL" | "Parcel" | "Bulk" | "Liquid";

// POST /truck: a carrier's free truck. `comodity` is spelled as the API expects
interface AddTruckPayload {
  from: PlaceLocation; // where the truck starts
  destinations?: PlaceLocation[]; // where it can go (at most 3, in order); left out = any direction
  departureDate: string; // calendar day it starts driving, "YYYY-MM-DD"
  truckType: AddCargoPayload["truckType"];
  shipmentType: TruckShipmentType;
  weight: number; // kg it can take
  volume: number; // m³ it can take
  price?: number; // left out = by agreement
  currency?: string;
  comodity?: string;
  comment?: string;
}

// PUT /truck/{id}: only the fields that change; `destinations: []` = any direction
type EditTruckPayload = Partial<AddTruckPayload>;

// active: on the board; cancelled: taken off by the company; freeze: taken off by
// the daily job (departure passed 30 days after posting)
type TruckStatus = "active" | "cancelled" | "freeze";

// A truck post's start or destination in a list; place names in the request language
interface TruckPoint {
  address: string;
  settlement?: string | null;
  region?: string | null;
  country?: string | null;
  countryCode?: string | null;
}

// A destination also has the road km from the start (null until computed)
interface TruckDestination extends TruckPoint {
  distance?: number | null;
}

// One truck post in GET /truck/board, /truck/my-trucks, /truck/favorites and
// /company/{id}/active-trucks. `company` only on the board and favorites,
// `status` only in my-trucks and favorites
interface Truck {
  id: string;
  truckNumber: number;
  shipmentType: TruckShipmentType;
  truckType: AddCargoPayload["truckType"];
  departureDate: string; // ISO date-time
  weight: number;
  volume: number;
  price: string | null; // decimal string ("1500.00"); null = by agreement
  currency: string | null;
  createdAt: string;
  editedAt?: string | null;
  from: TruckPoint;
  destinations: TruckDestination[]; // empty = any direction
  anyDirection: boolean;
  company?: CargoCompany;
  isPlatformTruck?: boolean;
  status?: TruckStatus;
}

// GET /truck/favorites item: whose list it is in and when it was marked
interface FavoriteTruck extends Truck {
  addedBy?: { memberId: string | null; fullName: string; role: "business" | "admin" | "dispatcher" };
  favoritedAt: string;
}

interface TruckListParams {
  page: number;
  limit: number;
  sort?: "newest" | "oldest" | "price_desc" | "price_asc";
  status?: TruckStatus;
  addedBy?: string;
}

// A point of GET /truck/{id}, with coordinates
interface TruckDetailsPoint extends TruckPoint {
  lat: number;
  lng: number;
}

// GET /truck/{id}: one post with places, routes, who offers it and its contacts
interface TruckDetails extends Omit<Truck, "from" | "destinations" | "company" | "status"> {
  isMine: boolean;
  isFavorite: boolean;
  comodity?: string | null;
  comment?: string | null;
  from: TruckDetailsPoint;
  destinations: (TruckDetailsPoint & { route?: { distanceM: number; durationS: number; geometry?: string | null } | null })[];
  company?: {
    id: string;
    companyName: string;
    companyType?: "carrier" | "combo" | null;
    phoneNumber?: string | null;
    businessEmail?: string | null;
    whatsAppNumber?: string | null;
    viberNumber?: string | null;
    country?: string | null;
    city?: string | null;
  };
  postedBy?: { id: string; fullName: string; role: "admin" | "dispatcher"; phoneNumber: string; email: string } | null;
  rating?: CompanyRating;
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
type CargoStatus = "active" | "covered" | "picked up" | "in transit" | "delivered" | "awaiting payment" | "cancelled" | "completed" | "freeze";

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

// GET /company/{companyId}: another company's public profile. Field spellings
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
  // Carrier / combo only: the 3 newest active truck posts and how many it has
  activeTrucks?: Truck[];
  activeTrucksCount?: number;
  rating?: CompanyRating;
  reviews?: CompanyReview[]; // the 3 newest
}

// GET /company/search item: a short summary, the rest is in GET /company/{companyId}.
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
  // Only posts of the companies in the caller's own favorites
  favoriteCompanies?: boolean;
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
  // Only the caller's favorite companies; missing in filters saved before it existed = off
  favoriteCompanies?: boolean;
}

// GET /truck/board query: the same filter, the truck's location as `from` and where it can go as `to`
interface TruckBoardFilters {
  favoriteCompanies?: boolean;
  fromLat?: number;
  fromLng?: number;
  fromRadius?: number;
  toLat?: number;
  toLng?: number;
  toRadius?: number;
  truckType?: string;
  shipmentType?: string;
  minPrice?: number;
  maxPrice?: number;
  minWeight?: number;
  maxWeight?: number;
  minVolume?: number;
  maxVolume?: number;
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

// GET /notification/all item. `data` says what it is about: `screen` (where a tap
// opens) and its ids. Lists are real arrays here; in a push they are comma-separated
type NotificationCategory = "account" | "listings" | "matching" | "deals";
interface AppNotification {
  id: string;
  type: string;
  category?: NotificationCategory;
  title: string;
  body: string;
  data?: Record<string, unknown> | null;
  read?: boolean;
  createdAt: string;
  updatedAt?: string;
}

// The categories a person can turn off; `account` always stays on
type NotificationSettingKey = "listings" | "matching";

// GET / PATCH /notification/settings, per person. `push`: the in-app switch for all
// pushes (kept across sign-ins); `deviceRegistered`: a device (this browser or a phone) has a token
interface NotificationSettings {
  push: boolean;
  deviceRegistered: boolean;
  categories: Record<NotificationSettingKey, boolean>;
}

type NotificationSettingsChange = Partial<Record<NotificationSettingKey | "push", boolean>>;

// POST /tickets ("Contact us"): one-way, our team answers by email
type FeedbackType = "BUG_REPORT" | "SUGGESTION" | "FEEDBACK";
interface FeedbackPayload {
  type: FeedbackType;
  message: string;
  context?: { platform: "web"; appVersion?: string; osVersion?: string; device?: string; screen?: string };
}

// GET /app-config: public settings the admins edit; null = not set yet
interface AppConfig {
  supportEmail: string | null;
  legalEntityName: string | null;
  currencies: { code: string; name: string; symbol: string }[];
}
