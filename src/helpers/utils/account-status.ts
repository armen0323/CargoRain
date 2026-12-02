// A company is approved once its email is confirmed and an admin has
// activated it. Until then the API leaves out who posted each load.
// Missing flags count as approved (older stored users).
export const isAccountApproved = (user?: User | null) =>
  user?.isVerified !== false && user?.userIsActive !== false;
