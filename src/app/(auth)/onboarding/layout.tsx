import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingProvider } from "@/lib/onboarding-context";
import { OnboardingProgress } from "@/components/onboarding/OnboardingProgress";

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <OnboardingProvider>
      <div className="mx-auto min-h-screen max-w-md px-4 py-6">
        <OnboardingProgress />
        {children}
      </div>
    </OnboardingProvider>
  );
}
