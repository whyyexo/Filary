import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { createRemoteJWKSet, jwtVerify } from "jose";

function readPrivateKey() {
  const raw = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim() || "";
  if (!raw) return "";
  return raw.replace(/\\n/g, "\n");
}

function firebaseProjectId() {
  return (
    process.env.FIREBASE_ADMIN_PROJECT_ID?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
    ""
  );
}

/** Full Admin SDK (service-account JSON). Blocked on many orgs. */
export function isFirebaseAdminConfigured() {
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID?.trim() &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim() &&
      readPrivateKey()
  );
}

/**
 * Enough to verify Google/Microsoft ID tokens without a private key
 * (uses Google's public JWKS — works when org policy blocks SA keys).
 */
export function isFirebaseVerifyConfigured() {
  return Boolean(firebaseProjectId()) || isFirebaseAdminConfigured();
}

let app: App | null = null;
let auth: Auth | null = null;

function getAdminApp(): App | null {
  if (!isFirebaseAdminConfigured()) return null;
  if (app) return app;
  if (getApps().length) {
    app = getApps()[0]!;
    return app;
  }
  app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID!.trim(),
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL!.trim(),
      privateKey: readPrivateKey(),
    }),
  });
  return app;
}

export function getFirebaseAdminAuth(): Auth | null {
  if (auth) return auth;
  const adminApp = getAdminApp();
  if (!adminApp) return null;
  auth = getAuth(adminApp);
  return auth;
}

type VerifiedFirebaseUser = {
  ok: true;
  uid: string;
  email: string;
  name: string | null;
  picture: string | null;
  provider: string;
};

type VerifyFail = { ok: false; error: string };

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

async function verifyWithPublicKeys(idToken: string): Promise<VerifiedFirebaseUser | VerifyFail> {
  const projectId = firebaseProjectId();
  if (!projectId) {
    return {
      ok: false,
      error:
        "Firebase project manquant. Ajoute NEXT_PUBLIC_FIREBASE_PROJECT_ID (ou FIREBASE_ADMIN_PROJECT_ID).",
    };
  }

  try {
    const { payload } = await jwtVerify(idToken, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });

    const email =
      typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    if (!email) {
      return { ok: false, error: "Ce compte n’a pas d’email." };
    }
    if (payload.email_verified === false) {
      return { ok: false, error: "Email non vérifié." };
    }

    const uid = typeof payload.sub === "string" ? payload.sub : "";
    if (!uid) {
      return { ok: false, error: "Token invalide ou expiré." };
    }

    const firebase = payload.firebase as
      | { sign_in_provider?: string }
      | undefined;

    return {
      ok: true,
      uid,
      email,
      name: typeof payload.name === "string" ? payload.name : null,
      picture: typeof payload.picture === "string" ? payload.picture : null,
      provider: firebase?.sign_in_provider || "unknown",
    };
  } catch {
    return { ok: false, error: "Token invalide ou expiré." };
  }
}

export async function verifyFirebaseIdToken(
  idToken: string
): Promise<VerifiedFirebaseUser | VerifyFail> {
  const adminAuth = getFirebaseAdminAuth();
  if (adminAuth) {
    try {
      const decoded = await adminAuth.verifyIdToken(idToken, true);
      const email = decoded.email?.trim().toLowerCase();
      if (!email) {
        return { ok: false, error: "Ce compte n’a pas d’email." };
      }
      if (decoded.email_verified === false) {
        return { ok: false, error: "Email non vérifié." };
      }
      const firebase = decoded.firebase as
        | { sign_in_provider?: string }
        | undefined;
      return {
        ok: true,
        uid: decoded.uid,
        email,
        name: typeof decoded.name === "string" ? decoded.name : null,
        picture: typeof decoded.picture === "string" ? decoded.picture : null,
        provider: firebase?.sign_in_provider || "unknown",
      };
    } catch {
      return { ok: false, error: "Token invalide ou expiré." };
    }
  }

  // Org policy blocked SA keys → public JWKS path.
  return verifyWithPublicKeys(idToken);
}
