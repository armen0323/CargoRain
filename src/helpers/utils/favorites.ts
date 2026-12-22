import { daysFrom } from "./days";

// Favorites' filters and order, worked out in the browser

export type FavoriteFilter = "soon" | "priced" | "inactive";
export const isFavoriteFilter = (value: string | null): value is FavoriteFilter => value === "soon" || value === "priced" || value === "inactive";

export type FavoriteSort = "day" | "saved" | "price";
export const FAVORITE_SORTS: FavoriteSort[] = ["day", "saved", "price"];
export const isFavoriteSort = (value: string | null): value is FavoriteSort => FAVORITE_SORTS.includes(value as FavoriteSort);

// What a saved load and a saved truck have in common
export interface FavoriteFacts {
  id: string;
  // Pick-up day / the day a truck is free
  date: string;
  price?: number;
  favoritedAt: string;
  // Still on the board
  isActive: boolean;
}

// Active, and today or tomorrow
export const isSoon = (post: FavoriteFacts, now: number | null) => {
  if (now == null || !post.isActive) return false;
  const days = daysFrom(now, post.date);
  return days === 0 || days === 1;
};

export const matchesFavoriteFilter = (post: FavoriteFacts, filter: FavoriteFilter | undefined, now: number | null) => {
  if (filter === "soon") return isSoon(post, now);
  if (filter === "priced") return post.price != null;
  if (filter === "inactive") return !post.isActive;
  return true;
};

// Nearest day first / last saved first / highest price first, posts without a price last
export const compareFavorites = (sort: FavoriteSort) => (a: FavoriteFacts, b: FavoriteFacts) => {
  if (sort === "saved") return b.favoritedAt.localeCompare(a.favoritedAt);
  if (sort === "price") return (b.price ?? -1) - (a.price ?? -1);
  return new Date(a.date).getTime() - new Date(b.date).getTime();
};
