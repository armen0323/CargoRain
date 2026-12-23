import { getCompanyHref } from "@/helpers/utils/cargo-format";
import { getEmailUrl, getPhoneDigits, getPhoneUrl } from "@/helpers/utils/contact-links";
import { FEATURES } from "@/consts/features";

// What the price and company cards of a details page need, the same for a load and a truck
export interface PostSummary {
  type: "cargo" | "truck";
  id: string;
  isMine: boolean;
  price?: CargoDetails["price"];
  truckType: string;
  // Of the route on the screen
  distanceM?: number;
  // Left out by the API until the viewer's account is approved
  company?: Omit<CargoDetailsCompany, "id"> & { id: string | null };
  companyHref?: string;
  postedBy?: CargoPostedBy | null;
  rating?: { average: number | null; count: number };
}

export const getLoadSummary = (cargo: CargoDetails): PostSummary => ({
  type: "cargo",
  id: cargo.id,
  isMine: cargo.isMine,
  price: cargo.price,
  truckType: cargo.truckType,
  distanceM: cargo.route?.distanceM,
  company: cargo.company,
  companyHref: cargo.company && getCompanyHref(cargo.company, cargo.id),
  postedBy: cargo.postedBy,
  rating: FEATURES.reviews && cargo.review ? { average: cargo.review.rating, count: cargo.review.count } : undefined,
});

// distanceM: of the destination picked on the page
export const getTruckSummary = (truck: TruckDetails, distanceM?: number): PostSummary => ({
  type: "truck",
  id: truck.id,
  isMine: truck.isMine,
  price: truck.price,
  truckType: truck.truckType,
  distanceM,
  company: truck.company,
  companyHref: truck.company && `/company/${encodeURIComponent(truck.company.id)}`,
  postedBy: truck.postedBy,
  rating: FEATURES.reviews ? truck.rating : undefined,
});

// The poster's own details come first; the company's are skipped when they're the same
const uniqueBy = (values: (string | null | undefined)[], normalize: (value: string) => string) => {
  const seen = new Set<string>();
  return values.filter((value): value is string => {
    if (!value?.trim()) return false;
    const normalized = normalize(value);
    if (seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
};

export const getPhones = ({ postedBy, company }: PostSummary) => uniqueBy([postedBy?.phoneNumber, company?.phoneNumber], getPhoneDigits);
export const getEmails = ({ postedBy, company }: PostSummary) => uniqueBy([postedBy?.email, company?.businessEmail], (email) => email.toLowerCase());

// The page's main button: call the person who posted it, else their company; write if there is no phone.
// Nothing on the company's own posts, or until the viewer's account is approved
export const getMainContact = (post: PostSummary) => {
  if (post.isMine) return undefined;
  const [phone] = getPhones(post);
  if (phone) return { channel: "phone" as const, url: getPhoneUrl(phone) };
  const [email] = getEmails(post);
  return email ? { channel: "email" as const, url: getEmailUrl(email) } : undefined;
};
