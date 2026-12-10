export type AppRole = "admin" | "user";

// UI state only. SQL policies remain the authorization boundary.
let verifiedToken = "";
let verifiedRole: AppRole = "user";

export function setVerifiedAppRole(token: string, role: AppRole) {
  verifiedToken = token;
  verifiedRole = role;
}

export function getVerifiedAppRole(token: string): AppRole {
  return token && token === verifiedToken ? verifiedRole : "user";
}

export function isAdminSession(_email?: string | null, appRole?: AppRole | null) {
  return appRole === "admin";
}
