// The API validates lowercase values on register (`"Customer"` is rejected)
type CompanyType = "customer" | "carrier" | "combo";

// Mirrors the backend `User` schema — a user *is* the company (no separate Company entity).
// Field spellings (e.g. `whatssAppNumber`) match the API as-is.
interface User {
  id: string;
  companyName: string;
  businessEmail: string;
  companyType: CompanyType;
  phoneNumber?: string;
  userIsActive?: boolean;
  isVerified?: boolean;
  docket?: string | number; // the API sends it as a number in some responses
  country?: string;
  // Not in the documented GET /profile schema yet; same name as on register
  companyRegistrationNumber?: string;
  // The legal address (GET /profile), as given on sign-up
  city?: string | null;
  streetAddress?: string | null;
  postalCode?: string | null;
  // How the company pays carriers (asked of companies that post loads)
  paymentType?: PaymentType | null;
  paymentTimeType?: number | null;
  whatssAppNumber?: string;
  viberNumber?: string;
  isEmailNotification?: boolean;
  companyDescription?: string;
  // GET /profile: the company's verification (pending, verified, info required)
  verification?: CompanyVerification;
  // GET /profile: who is signed in — the company itself, or one of its members
  account?: ProfileAccount;
}

// For the business account only `{ role: "business" }`; for a member, their own record
type ProfileAccount = { role: "business" } | ({ role: MemberRole } & Omit<TeamMember, "role" | "companyId">);
