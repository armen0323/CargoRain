// What the site has and the mobile app (load-board) doesn't show yet. Off, so the two match;
// the code stays. Turn one back on when it comes to mobile, or when the site should have it alone
type Feature =
  | "subscription"
  | "reviews"
  | "companyPaymentTerms"
  | "safetyTips"
  | "pricePerKm"
  | "boardDayFilter"
  | "boardFavorites"
  | "boardCounts"
  | "newPostsPill"
  | "myPostsStatusFilter"
  | "favoritesTools"
  | "favoriteCompaniesTools"
  | "notificationTools"
  | "accountOverview"
  | "forumExtras"
  | "mapPosts";

export const FEATURES: Record<Feature, boolean> = {
  // Plans can't be bought yet: the plan card, /paywall and /subscription-status
  subscription: false,
  // Ratings and reviews have no real API yet: the cards, the counts and /company/reviews
  reviews: false,
  // How and when a company pays, on its profile and in Account info (a load's own terms stay)
  companyPaymentTerms: false,
  // The "Be careful" card on loads, trucks and companies
  safetyTips: false,
  // $/km beside a price
  pricePerKm: false,
  // The pick-up day as a field of the Board's search bar (the filter dialog always has it)
  boardDayFilter: false,
  // The heart on the Board's rows (a load's or truck's own page keeps it)
  boardFavorites: false,
  // How many posts and offers there are, in titles, tabs and over lists
  boardCounts: false,
  // "↑ N new" over the Board and the forum
  newPostsPill: false,
  // Status chips on My Posts
  myPostsStatusFilter: false,
  // Quick filters and the order on Favorites
  favoritesTools: false,
  // Type tiles, search, the order and "their loads" on Saved companies
  favoriteCompaniesTools: false,
  // All / Unread, the kinds, the settings card and the categories on Notifications
  notificationTools: false,
  // Account's numbers, tiles and the way to the own company's page
  accountOverview: false,
  // The forum's side columns, member counts, New marks and the preview of a post being written
  forumExtras: false,
  // Loads and trucks on the map; without them it is the map alone
  mapPosts: false,
};
