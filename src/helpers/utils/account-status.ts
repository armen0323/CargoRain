// A company is approved once its email is confirmed and an admin has
// activated it. Until then the API leaves out who posted each load.
// Missing flags count as approved (older stored users).
export const isAccountApproved = (user?: User | null) => user?.isVerified !== false && user?.userIsActive !== false;

// What the verification banner shows: the team is checking the company, or
// it asked a question (with `reason`). Null once verified. Without
// `verification` (older stored users), an inactive company counts as pending
export const getPendingVerification = (user?: User | null): { status: "PENDING" | "INFO_REQUIRED"; reason: string | null } | null => {
  const verification = user?.verification;
  if (verification) {
    return verification.status === "VERIFIED" ? null : { status: verification.status, reason: verification.reason };
  }
  return user?.userIsActive === false ? { status: "PENDING", reason: null } : null;
};

// Why the company can't post, use the forum or search companies yet; null once
// it is verified. A plain string, so it is safe as a store selector
export const getAccountLock = (user?: User | null): "PENDING" | "INFO_REQUIRED" | null => getPendingVerification(user)?.status ?? (isAccountApproved(user) ? null : "PENDING");
