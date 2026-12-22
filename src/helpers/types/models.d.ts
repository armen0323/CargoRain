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
  postalCode?: string | null; // "" or null clears it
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

// How a load or truck is paid, apart from its price
interface PaymentTerms {
  method: import("@/consts").PaymentMethod;
  prepaymentPercent: number | null; // 1-100, null = no prepayment
  // The rest is paid this many banking days after unloading, null = right after
  bankingDays: number | null;
}

// Offers: what a carrier or combo company asks for someone else's load
type OfferStatus = "pending" | "accepted" | "declined";
type OfferAnswer = Exclude<OfferStatus, "pending">;

// POST /cargo/{id}/offers, PUT /cargo/{id}/offers/mine
interface OfferPayload {
  price: number;
  pickUpDate?: string; // calendar day, "YYYY-MM-DD"; none = not offered
  payment?: PaymentTerms; // none = not offered
}

// An offer my company made on someone else's load
interface MyOffer {
  id: string;
  price: number;
  pickUpDate: string | null; // calendar day; null = not offered
  payment: PaymentTerms | null; // null = not offered
  status: OfferStatus; // edited, deleted or answered only while "pending"
  createdAt: string;
}

// An offer another company made on my load
interface Offer extends MyOffer {
  company: { id: string; companyName: string | null };
}

// The load an offer in a list is about; `company` posted it
interface OfferLoad extends Cargo {
  status: CargoStatus;
}

// GET /offers/made (carrier and combo) and /offers/received (customer and
// combo); the other company type gets 403
interface OfferListParams {
  page: number;
  limit: number;
}

// `load` is null when the load itself is gone
type MadeOffer = MyOffer & { load: OfferLoad | null };
type ReceivedOffer = Offer & { load: OfferLoad | null };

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
  truckType: import("@/consts").TruckType;
  payment?: PaymentTerms;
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
  payment?: PaymentTerms;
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
  payment?: PaymentTerms | null; // null when posted without terms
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
  region?: string | null;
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
  editedAt?: string | null; // the last edit; the age counts from it when set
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
  offersCount?: number; // waiting or accepted; declined ones are not counted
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
  // Active dispatchers by name; [] for none. Left out for an account not approved yet
  dispatchers?: CompanyDispatcher[];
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
  // YYYY-MM-DD: only loads picked up that day (backend: to be added; ignored until then)
  pickUpDate?: string;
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
  // Only posts for this day (YYYY-MM-DD); missing = any day
  day?: string;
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
  // YYYY-MM-DD: only trucks free that day (backend: to be added; ignored until then)
  departureDate?: string;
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
  payment?: PaymentTerms | null; // null when posted without terms
  canMakeOffer?: boolean; // shows "Make an offer"; missing on an older server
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
  editedAt?: string | null; // the last edit; the age counts from it when set
  pickUp: CargoDetailsPoint | null;
  delivery: CargoDetailsPoint | null;
  // null until computed, or when there's no road; geometry is a precision-6 polyline
  route: { distanceM: number; durationS: number; geometry: string | null } | null;
  company?: CargoDetailsCompany;
  postedBy?: CargoPostedBy | null;
  review?: { rating: number | null; count: number };
}

// GET /notification/all item. `data` says what it is about: `route` (the screen a tap
// opens: /freight/{id}, /truck/{id}, /account-info), the older `screen`, and its ids.
// Lists are real arrays here; in a web push every value is a string
type NotificationCategory = "account" | "matching";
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

// The categories a person can turn off; `account` always stays on (the API's SWITCHABLE_CATEGORIES)
type NotificationSettingKey = "matching";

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

// Forum (/forum/*, mobile: More → Forum): companies talk freight with each
// other. Only approved companies with forum access (403 otherwise, reading included)
type ForumCategory = "general" | "routes" | "rates" | "equipment" | "customs" | "app" | "scam_fraud";

// The company's vote on a post: like, dislike or none (shared by everyone in the company)
type ForumVote = "up" | "down" | null;

// Who wrote a post or comment: always a company
interface ForumAuthor {
  companyId: string | null; // null once the company was deleted
  companyName: string;
  isVerified: boolean;
}

interface ForumComment {
  id: string;
  postId: string;
  author: ForumAuthor;
  body: string;
  createdAt: string;
}

interface ForumPost {
  id: string;
  category: ForumCategory;
  author: ForumAuthor;
  body: string; // plain text; its first line reads as the title
  createdAt: string;
  likes: number;
  dislikes: number;
  commentsCount: number; // the same for everyone; blocked companies' comments count too
  isPinned: boolean; // by the CargoRain team; first in the `new` list
  myVote: ForumVote;
  reportedByMe: boolean;
  canDelete: boolean; // the server's rule (company admins, the author); never computed here
  // Optional until the server sends them; the page hides what is missing
  viewsCount?: number; // distinct companies that opened the post
  lastComment?: ForumLastComment | null; // the newest comment's author and time; null with no comments
}

interface ForumLastComment {
  author: ForumAuthor;
  createdAt: string;
}

// GET /forum/stats: the header's counts and the Unanswered tab's badge
interface ForumStats {
  membersCount: number; // approved companies with forum access
  onlineCount: number; // of them, active in the last 5 minutes
  unansweredCount: number; // visible posts with no comments (this topic when ?category= is given)
}

// Newest first (pinned on top), or likes − dislikes + commenters
type ForumSort = "new" | "top";

interface ForumPostsParams {
  page: number;
  limit: number;
  category?: ForumCategory;
  sort: ForumSort;
  q?: string; // search in the post's text, case-insensitive
  unanswered?: boolean; // only posts with commentsCount = 0
}

interface CreateForumPostPayload {
  category: ForumCategory;
  body: string;
}

type ShareChannel = "whatsapp" | "telegram" | "viber" | "facebook" | "messenger" | "email" | "sms" | "copy_link" | "qr" | "other"; // known to be an app outside this list, never a guess

// POST /shares
interface SharePayload {
  targetType: "cargo" | "truck" | "company";
  targetId: string;
  channel?: ShareChannel; // left out when we don't know where it went
}

// The company's verification (GET /profile `verification`). REJECTED never
// comes: a declined company's account is deleted and the reason emailed
type VerificationStatus = "PENDING" | "VERIFIED" | "INFO_REQUIRED";

interface CompanyVerification {
  status: VerificationStatus;
  // INFO_REQUIRED: the team's question as written; otherwise null
  reason: string | null;
  updatedAt: string;
}

// An active dispatcher of a company, listed on its profile with their contacts
interface CompanyDispatcher {
  id: string;
  fullName: string;
  phoneNumber: string;
  email: string;
}
