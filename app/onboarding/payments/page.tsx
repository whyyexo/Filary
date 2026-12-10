import PaymentsOnboardingPage from "@/components/onboarding/payments-onboarding";

export const metadata = {
  title: "Set up payments",
  description: "Connect Stripe and learn how Filary payouts work.",
};

export default function OnboardingPaymentsRoute() {
  return <PaymentsOnboardingPage />;
}
