
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 sm:py-12">
          <div className="mx-auto max-w-5xl">
            <p className="text-slate-400">Loading your dashboard...</p>
          </div>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await io();
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("student_profiles")
    .select(`
      id,
      display_name,
      university_id,
      programme_id,
      academic_level_id,
      academic_session_id
    `)
    .eq("student_id", user.id)
    .maybeSingle();

  if (!profile) {
    redirect("/onboarding");
  }

  const [
    { data: university },
    { data: programme },
    { data: academicLevel },
    { data: academicSession },
  ] = await Promise.all([
    supabase
      .from("universities")
      .select("name, acronym")
      .eq("id", profile.university_id)
      .maybeSingle(),

    supabase
      .from("programmes")
      .select("name")
      .eq("id", profile.programme_id)
      .maybeSingle(),

    supabase
      .from("academic_levels")
      .select("display_name")
      .eq("id", profile.academic_level_id)
      .maybeSingle(),

    supabase
      .from("academic_sessions")
      .select("session_name")
      .eq("id", profile.academic_session_id)
      .maybeSingle(),
  ]);

  const laterStageCodes = [
    "CERTIFICATE",
    "RESULT-NOTIFICATION",
    "STUDENT-AFFAIRS",
    "PROJECT-DEFENCE",
    "CONVOCATION-GOWN",
    "CONVOCATION-PACK",
    "ACADEMIC-GOWN-HIRE",
  ];

  const { data: dashboardFees, error: feesError } = await supabase
    .from("session_fees")
    .select("id, fee_catalogue!inner(fee_code)")
    .eq("academic_session_id", profile.academic_session_id)
    .eq("programme_id", profile.programme_id)
    .eq("academic_level_id", profile.academic_level_id)
    .eq("publication_status", "published");

  if (feesError) {
    console.error("Dashboard fee query error:", feesError.message);
  }

  const initialDashboardFees = (dashboardFees ?? []).filter((fee) => {
    const catalogue = fee.fee_catalogue as unknown as {
      fee_code: string;
    };

    return !laterStageCodes.includes(catalogue.fee_code);
  });

  const { data: dashboardStatuses, error: statusesError } = await supabase
    .from("student_fee_status")
    .select("session_fee_id, payment_status")
    .eq("student_id", user.id)
    .in(
      "session_fee_id",
      initialDashboardFees.map((fee) => fee.id)
    );

  if (statusesError) {
    console.error("Dashboard payment status error:", statusesError.message);
  }

  const paidFees = (dashboardStatuses ?? []).filter(
    (item) => item.payment_status === "paid"
  ).length;

  const totalFees = initialDashboardFees.length;
  const outstandingFees = totalFees - paidFees;

  const feeProgress =
    totalFees > 0 ? Math.round((paidFees / totalFees) * 100) : 0;

  const { data: registrationProcedure, error: procedureError } =
    await supabase
      .from("session_procedures")
      .select(`
        id,
        procedure_name:procedures!inner(procedure_name),
        procedure_requirements (
          id,
          requirement_name,
          description,
          is_mandatory,
          display_order
        )
      `)
      .eq("academic_session_id", profile.academic_session_id)
      .eq("programme_id", profile.programme_id)
      .eq("academic_level_id", profile.academic_level_id)
      .eq("publication_status", "published")
      .eq("procedures.is_active", true)
      .maybeSingle();

  if (procedureError) {
    console.error("Registration procedure query error:", procedureError.message);
  }

  const checklistRequirements =
    registrationProcedure?.procedure_requirements ?? [];

  const { data: checklistStatuses, error: checklistError } =
    checklistRequirements.length > 0
      ? await supabase
          .from("student_checklist_status")
          .select("procedure_requirement_id, is_completed")
          .eq("student_id", user.id)
          .in(
            "procedure_requirement_id",
            checklistRequirements.map((item) => item.id)
          )
      : { data: [], error: null };

  if (checklistError) {
    console.error("Checklist status query error:", checklistError.message);
  }

  const completedRequirements = (checklistStatuses ?? []).filter(
    (item) => item.is_completed
  ).length;

  const totalRequirements = checklistRequirements.length;

  const checklistProgress =
    totalRequirements > 0
      ? Math.round((completedRequirements / totalRequirements) * 100)
      : 0;

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <p className="text-sm font-medium text-slate-500">
            YOUR ACADEMIC PROFILE
          </p>

          <h2 className="mt-2 break-words text-2xl font-bold text-slate-900">
            {profile.display_name || user.user_metadata?.display_name || "Student"}
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">University</p>
              <p className="font-semibold text-slate-800">
                {university?.name || "Not available"}
                {university?.acronym ? ` (${university.acronym})` : ""}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Programme</p>
              <p className="font-semibold text-slate-800">
                {programme?.name || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Academic level</p>
              <p className="font-semibold text-slate-800">
                {academicLevel?.display_name || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Academic session</p>
              <p className="font-semibold text-slate-800">
                {academicSession?.session_name || "Not available"}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:mt-6 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">
                FEE PAYMENT PROGRESS
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                {feeProgress}% completed
              </h2>
            </div>

            <div className="text-right sm:ml-auto">
              <p className="text-2xl font-bold text-slate-900">
                {paidFees}/{totalFees}
              </p>
              <p className="text-sm text-slate-500">Fees marked paid</p>
            </div>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${feeProgress}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
            <p className="text-green-700">{paidFees} marked paid</p>
            <p className="text-amber-700">{outstandingFees} outstanding</p>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Progress is based on your personal payment records, not university payment confirmation.
          </p>

          <a
            href="/fees"
            className="mt-5 inline-block font-semibold text-blue-700 hover:underline"
          >
            Manage fee records →
          </a>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:mt-6 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">
                REGISTRATION CHECKLIST
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                {registrationProcedure ? `${checklistProgress}% completed` : "Not yet available"}
              </h2>
            </div>

            {registrationProcedure && (
              <p className="text-lg font-bold text-slate-900">
                {completedRequirements}/{totalRequirements}
              </p>
            )}
          </div>

          {registrationProcedure ? (
            <>
              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${checklistProgress}%` }}
                />
              </div>

              <p className="mt-4 text-sm text-slate-600">
                {completedRequirements} completed · {totalRequirements - completedRequirements} remaining
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Completion is based on your personal checklist records.
              </p>
            </>
          ) : (
            <p className="mt-4 text-sm text-slate-600">
              Your registration checklist is being prepared. It will appear here when the applicable university information has been reviewed and published.
            </p>
          )}
        </section>

        <form action="/logout" method="POST" className="mt-5 sm:mt-6">
          <button
            type="submit"
            className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Log out
          </button>
        </form>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="font-semibold">Academic Roadmap</h2>
            <p className="mt-2 text-sm text-slate-400">
              Explore your courses and academic structure.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="font-semibold">Fee Planner</h2>
            <p className="mt-2 text-sm text-slate-400">
              Organise your university fees and payment status.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="font-semibold">Registration Checklist</h2>
            <p className="mt-2 text-sm text-slate-400">
              Keep track of your registration requirements.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
