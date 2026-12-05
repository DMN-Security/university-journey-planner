import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import RegistrationChecklist from "./registration-checklist";

export default function RegistrationPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 sm:py-12">
          <div className="mx-auto max-w-5xl">
            <p className="text-sm font-semibold tracking-wide text-slate-400">
              YOUR UNIVERSITY JOURNEY
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Registration Checklist
            </h1>
            <p role="status" className="mt-3 text-slate-400">
              Loading your registration information...
            </p>
          </div>
        </main>
      }
    >
      <RegistrationContent />
    </Suspense>
  );
}

async function RegistrationContent() {
  await io();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("student_profiles")
    .select(
      "university_id, programme_id, academic_level_id, academic_session_id"
    )
    .eq("student_id", user.id)
    .maybeSingle();

  if (!profile) redirect("/onboarding");

  const { data: procedure, error: procedureError } = await supabase
    .from("session_procedures")
    .select("id")
    .eq("academic_session_id", profile.academic_session_id)
    .eq("programme_id", profile.programme_id)
    .eq("academic_level_id", profile.academic_level_id)
    .eq("publication_status", "published")
    .maybeSingle();

  if (procedureError) {
    console.error("Registration page query error:", procedureError.message);
  }

  let steps: {
    id: string;
    step_number: number;
    title: string;
    instructions: string | null;
    external_url: string | null;
  }[] = [];

  let requirements: {
    id: string;
    requirement_name: string;
    description: string | null;
    is_mandatory: boolean;
    display_order: number;
  }[] = [];

  let completedIds: string[] = [];

  if (procedure) {
    const [{ data: procedureSteps }, { data: procedureRequirements }] =
      await Promise.all([
      supabase
        .from("procedure_steps")
        .select("id, step_number, title, instructions, external_url")
        .eq("session_procedure_id", procedure.id)
        .order("step_number"),

      supabase
        .from("procedure_requirements")
        .select("id, requirement_name, description, is_mandatory, display_order")
        .eq("session_procedure_id", procedure.id)
        .order("display_order"),
      ]);

    steps = procedureSteps ?? [];
    requirements = procedureRequirements ?? [];

    if (requirements.length > 0) {
      const { data: statuses, error: statusError } = await supabase
        .from("student_checklist_status")
        .select("procedure_requirement_id, is_completed")
        .eq("student_id", user.id)
        .in(
          "procedure_requirement_id",
          requirements.map((item) => item.id)
        );

      if (statusError) {
        console.error("Registration status query error:", statusError.message);
      }

      completedIds = (statuses ?? [])
        .filter((item) => item.is_completed)
        .map((item) => item.procedure_requirement_id);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-blue-400 hover:underline"
        >
          ← Back to dashboard
        </Link>

        <header className="mt-6 sm:mt-8">
          <p className="text-sm font-medium tracking-wide text-slate-400">
            YOUR UNIVERSITY JOURNEY
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Registration Checklist
          </h1>

          <p className="mt-3 max-w-2xl text-slate-400">
            Follow your university registration process and keep track of
            the requirements you have completed.
          </p>
        </header>

        {!procedure ? (
          <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:mt-8 sm:p-8">
            <h2 className="text-xl font-semibold">
              Registration guide not yet available
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              The registration information for your academic profile is
              being prepared. It will appear here once it has been reviewed
              and published.
            </p>
          </section>
        ) : (
          <>
            <section className="mt-8">
              <h2 className="text-xl font-bold">Registration steps</h2>

              <div className="mt-4 space-y-4">
                {steps.map((step) => (
                  <article
                    key={step.id}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold">
                        {step.step_number}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold">{step.title}</h3>

                        {step.instructions && (
                          <p className="mt-2 text-sm leading-6 text-slate-400">
                            {step.instructions}
                          </p>
                        )}

                        {step.external_url && (
                          <a
                            href={step.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-block text-sm font-semibold text-blue-400 hover:underline"
                          >
                            Open relevant portal →
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="mt-10">
              <h2 className="text-xl font-bold">Your requirements</h2>

              <p className="mt-2 text-sm text-slate-400">
                Mark each requirement as completed when you finish it.
              </p>

              <RegistrationChecklist
                studentId={user.id}
                requirements={requirements}
                initialCompletedIds={completedIds}
              />
            </section>
          </>
        )}
      </div>
    </main>
  );
}