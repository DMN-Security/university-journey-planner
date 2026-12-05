
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OnboardingForm from "./onboarding-form";

export const metadata = {
  title: "Student Onboarding | University Journey Planner",
};

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 sm:py-12">
          <div className="mx-auto max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
              University Journey Planner
            </p>
            <h1 className="mt-5 text-3xl font-bold">
              Set up your student profile
            </h1>
            <p role="status" className="mt-3 text-slate-400">
              Loading your profile setup...
            </p>
          </div>
        </main>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}

async function OnboardingContent() {
  await io();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: existingProfile } = await supabase
    .from("student_profiles")
    .select("id")
    .eq("student_id", user.id)
    .maybeSingle();

  if (existingProfile) {
    redirect("/dashboard");
  }

  const [
    { data: universities },
    { data: programmes },
    { data: academicLevels },
    { data: academicSessions },
  ] = await Promise.all([
    supabase
      .from("universities")
      .select("id, name")
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("programmes")
      .select("id, name")
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("academic_levels")
      .select("id, display_name")
      .eq("is_active", true)
      .order("sequence_number"),
    supabase
      .from("academic_sessions")
      .select("id, session_name")
      .eq("is_active", true)
      .order("session_name"),
  ]);

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
          University Journey Planner
        </p>

        <h1 className="mt-5 text-2xl font-bold sm:text-3xl">
          Set up your student profile
        </h1>

        <p className="mt-3 text-slate-400">
          Tell us about your university and academic programme
          so we can organise your academic journey.
        </p>

        <OnboardingForm
          universities={universities ?? []}
          programmes={programmes ?? []}
          academicLevels={academicLevels ?? []}
          academicSessions={academicSessions ?? []}
          displayName={user.user_metadata?.display_name || "Student"}
        />
      </div>
    </main>
  );
}
