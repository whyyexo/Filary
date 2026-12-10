"use client";

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  type Auth,
  type UserCredential,
} from "firebase/auth";

export type FirebaseOAuthProviderId = "google" | "microsoft";

function firebaseWebConfig() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() || "";
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() || "";
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() || "";
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() || "";
  return {
    apiKey,
    authDomain,
    projectId,
    appId,
    configured: Boolean(apiKey && authDomain && projectId && appId),
  };
}

export function isFirebaseConfigured() {
  return firebaseWebConfig().configured;
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

function getFirebaseApp(): FirebaseApp | null {
  const cfg = firebaseWebConfig();
  if (!cfg.configured) return null;
  if (app) return app;
  app = getApps()[0] ?? initializeApp({
    apiKey: cfg.apiKey,
    authDomain: cfg.authDomain,
    projectId: cfg.projectId,
    appId: cfg.appId,
  });
  return app;
}

export function getFirebaseAuth(): Auth | null {
  if (auth) return auth;
  const firebaseApp = getFirebaseApp();
  if (!firebaseApp) return null;
  auth = getAuth(firebaseApp);
  return auth;
}

function mapPopupError(err: unknown): string {
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code: string }).code)
      : "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Connexion annulée.";
  }
  if (code === "auth/unauthorized-domain") {
    return "Domaine non autorisé dans Firebase (ajoutez localhost / votre domaine).";
  }
  if (code === "auth/account-exists-with-different-credential") {
    return "Un compte existe déjà avec le même email via un autre provider.";
  }
  return err instanceof Error ? err.message : "Impossible de se connecter.";
}

async function finishPopup(
  cred: UserCredential,
  provider: FirebaseOAuthProviderId
): Promise<{
  ok: true;
  idToken: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  provider: FirebaseOAuthProviderId;
} | { ok: false; error: string }> {
  const idToken = await cred.user.getIdToken(true);
  return {
    ok: true,
    idToken,
    email: cred.user.email || "",
    displayName: cred.user.displayName,
    photoURL: cred.user.photoURL,
    provider,
  };
}

/** Google popup — returns Firebase ID token for the server bridge. */
export async function signInWithGooglePopup() {
  const firebaseAuth = getFirebaseAuth();
  if (!firebaseAuth) {
    return {
      ok: false as const,
      error:
        "Firebase n’est pas configuré. Ajoute NEXT_PUBLIC_FIREBASE_* dans .env.local.",
    };
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  provider.addScope("email");
  provider.addScope("profile");

  try {
    const cred = await signInWithPopup(firebaseAuth, provider);
    return finishPopup(cred, "google");
  } catch (err) {
    return { ok: false as const, error: mapPopupError(err) };
  }
}

/** Microsoft (Azure AD) popup via Firebase. */
export async function signInWithMicrosoftPopup() {
  const firebaseAuth = getFirebaseAuth();
  if (!firebaseAuth) {
    return {
      ok: false as const,
      error:
        "Firebase n’est pas configuré. Ajoute NEXT_PUBLIC_FIREBASE_* dans .env.local.",
    };
  }

  const provider = new OAuthProvider("microsoft.com");
  provider.setCustomParameters({ prompt: "select_account" });
  provider.addScope("email");
  provider.addScope("openid");
  provider.addScope("profile");

  try {
    const cred = await signInWithPopup(firebaseAuth, provider);
    return finishPopup(cred, "microsoft");
  } catch (err) {
    return { ok: false as const, error: mapPopupError(err) };
  }
}
