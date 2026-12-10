import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import AuthPageClient from "@/components/auth/auth-page";

export const metadata = {
  title: "Log in",
  description: "Sign in to Filary.",
};

export default async function AuthPage() {
  const token = (await cookies()).get("kivo_access_token")?.value;
  if (token) redirect("/dashboard");

  return (
    <Suspense>
      <AuthPageClient />
    </Suspense>
  );
}
