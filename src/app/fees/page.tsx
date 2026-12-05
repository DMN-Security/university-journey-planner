
import { Suspense } from "react";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import FeePaymentTracker from "./fee-payment-tracker";

export const metadata = {
  title: "Fee Planner",
  description: "Explore university fees and plan your student expenses.",
};

type PaymentInstruction = {
  payment_method: string | null;
  payment_location: string | null;
  instructions: string | null;
  payment_url: string | null;
};

type FeeRecord = {
  id: string;
  amount: number;
  currency: string;
  requirement_status: string;
  payment_timing: string | null;
  notes: string | null;
  verification_status: string;
  last_updated_at: string | null;
  fee_catalogue: {
    fee_code: string;
    fee_name: string;
    category: string;
    description: string | null;
  } | null;
  payment_instructions: PaymentInstruction[];
};

const laterStageCodes = [
  "CERTIFICATE",
  "RESULT-NOTIFICATION",
  "STUDENT-AFFAIRS",
  "PROJECT-DEFENCE",
  "CONVOCATION-GOWN",
  "CONVOCATION-PACK",
  "ACADEMIC-GOWN-HIRE",
];

const categories = [
  { id: "university_charges", label: "University Charges" },
  { id: "administrative_charges", label: "Admission & Administrative Charges" },
  { id: "faculty_dues", label: "Faculty Dues" },
  { id: "departmental_dues", label: "Departmental Dues" },
  { id: "course_registration", label: "Course Registration" },
  { id: "textbooks_materials", label: "Textbooks & Learning Materials" },
  { id: "orientation_matriculation", label: "Orientation & Matriculation" },
];

function formatAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currency || "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    mandatory: "Mandatory",
    optional: "Optional",
    conditional: "Conditional",
    to_confirm: "To be confirmed",
  };

  return labels[status] ?? status;
}

function FeeCard({
  fee,
  initialStatus,
  isLoggedIn,
}: {
  fee: FeeRecord;
  initialStatus: "paid" | "outstanding";
  isLoggedIn: boolean;
}) {
  const details = fee.fee_catalogue;
  if (!details) return null;

  const instructions = fee.payment_instructions ?? [];

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {details.fee_code}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">
            {details.fee_name}
          </h3>
        </div>

        <p className="text-xl font-bold text-slate-900">
          {formatAmount(fee.amount, fee.currency)}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800">
          {statusLabel(fee.requirement_status)}
        </span>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
          Officially supplied data
        </span>
      </div>

      {fee.payment_timing && (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase text-slate-500">
            When to pay
          </p>
          <p className="mt-1 text-sm text-slate-700">
            {fee.payment_timing}
          </p>
        </div>
      )}

      {fee.notes && (
        <p className="mt-3 text-sm leading-6 text-slate-600">
          {fee.notes}
        </p>
      )}

      {instructions.length > 0 ? (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Payment information
          </p>

          {instructions.map((item, index) => (
            <div key={index} className="mt-2 space-y-1 text-sm text-slate-700">
              {item.payment_method && (
                <p>
                  <strong>Method:</strong> {item.payment_method}
                </p>
              )}

              {item.payment_location && (
                <p>
                  <strong>Location:</strong> {item.payment_location}
                </p>
              )}

              {item.instructions && <p>{item.instructions}</p>}

              {item.payment_url && (
                <a
                  href={item.payment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-semibold text-blue-700 underline"
                >
                  Visit payment portal
                </a>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-500">
          Payment instructions are not currently available.
        </p>
      )}

      {fee.last_updated_at && (
        <p className="mt-4 text-xs text-slate-400">
          Last updated:{" "}
          {new Date(fee.last_updated_at).toLocaleDateString("en-GB")}
        </p>
      )}

      <FeePaymentTracker
        feeId={fee.id}
        initialStatus={initialStatus}
        isLoggedIn={isLoggedIn}
      />
    </article>
  );
}

export default function FeesPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <header className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900">Fee Planner</h1>
            <p role="status" className="mt-3 text-slate-600">
              Loading fee information...
            </p>
          </header>
        </main>
      }
    >
      <FeesContent />
    </Suspense>
  );
}

async function FeesContent() {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  const { data: fees, error } = await supabase
    .from("session_fees")
    .select(`
      id,
      amount,
      currency,
      requirement_status,
      payment_timing,
      notes,
      verification_status,
      last_updated_at,
      fee_catalogue (
        fee_code,
        fee_name,
        category,
        description
      ),
      payment_instructions (
        payment_method,
        payment_location,
        instructions,
        payment_url
      ),
      academic_sessions (
        session_name
      )
    `)
    .eq("publication_status", "published")
    .eq("academic_sessions.session_name", "2026/2027");

  const feeRecords = (fees ?? []) as unknown as FeeRecord[];
  const savedStatuses: Record<string, "paid" | "outstanding"> = {};

  if (user && feeRecords.length > 0) {
    const { data: statuses, error: statusError } = await supabase
      .from("student_fee_status")
      .select("session_fee_id, payment_status")
      .eq("student_id", user.id)
      .in(
        "session_fee_id",
        feeRecords.map((fee) => fee.id)
      );

    if (statusError) {
      console.error("Could not load saved fee statuses:", statusError.message);
    } else {
      for (const item of statuses ?? []) {
        if (
          item.payment_status === "paid" ||
          item.payment_status === "outstanding"
        ) {
          savedStatuses[item.session_fee_id] = item.payment_status;
        }
      }
    }
  }

  if (authError) {
    console.error("Fee Planner authentication error:", authError.message);
  }

  const isLoggedIn = Boolean(user);

  const initialFees = feeRecords.filter(
    (fee) =>
      fee.fee_catalogue &&
      !laterStageCodes.includes(fee.fee_catalogue.fee_code)
  );

  const laterFees = feeRecords.filter(
    (fee) =>
      fee.fee_catalogue &&
      laterStageCodes.includes(fee.fee_catalogue.fee_code)
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-6 sm:mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
          ESUT · Computer Science · 100 Level
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
          Fee Planner
        </h1>

        <p className="mt-3 max-w-2xl text-slate-600">
          Understand your university expenses, when payments apply,
          and where to obtain payment instructions.
        </p>
      </header>

      <section className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 sm:mb-8 sm:p-5">
        <h2 className="font-semibold text-amber-900">
          Important: Reference fee information
        </h2>
        <p className="mt-2 text-sm leading-6 text-amber-800">
          These amounts are based on the 2026/2027 academic session
          and are provided for planning purposes only. They are not
          confirmed fees for 2027/2028. ESUT may change its charges.
          Confirm current amounts through official university channels
          before making payments.
        </p>
      </section>

      {error ? (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          We couldn't load the fee information. Please try again later.
        </p>
      ) : (
        <>
          <div className="mb-8 grid gap-3 sm:mb-10 sm:grid-cols-3 sm:gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Initial-planning fees</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {initialFees.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Later-stage fees</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {laterFees.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Reference session</p>
              <p className="mt-2 text-xl font-bold text-slate-900">
                2026/2027
              </p>
            </div>
          </div>

          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">
                100 Level Planning Fees
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Fees relevant to admission, registration and preparation
                for your first year. Check each requirement and payment
                timing before paying.
              </p>
            </div>

            {categories.map((category) => {
              const categoryFees = initialFees.filter(
                (fee) => fee.fee_catalogue?.category === category.id
              );

              if (categoryFees.length === 0) return null;

              return (
                <div key={category.id} className="mb-9">
                  <h3 className="mb-4 text-lg font-bold text-slate-800">
                    {category.label}
                    <span className="ml-2 text-sm font-normal text-slate-500">
                      ({categoryFees.length})
                    </span>
                  </h3>

                  <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
                    {categoryFees.map((fee) => (
                      <FeeCard
                        key={fee.id}
                        fee={fee}
                        initialStatus={savedStatuses[fee.id] ?? "outstanding"}
                        isLoggedIn={Boolean(user)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </section>

          <section className="mt-14 border-t border-slate-200 pt-10">
            <h2 className="text-2xl font-bold text-slate-900">
              Later-Stage Fees
            </h2>
            <p className="mt-2 mb-6 text-sm text-slate-600">
              These charges relate to later academic milestones or
              specific circumstances. They should not be treated as
              immediate admission expenses.
            </p>

            <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
              {laterFees.map((fee) => (
                <FeeCard
                  key={fee.id}
                  fee={fee}
                  initialStatus={savedStatuses[fee.id] ?? "outstanding"}
                  isLoggedIn={Boolean(user)}
                />
              ))}
            </div>
          </section>

          <section className="mt-10 rounded-xl border border-blue-200 bg-blue-50 p-5">
            <h2 className="font-semibold text-blue-950">
              Keep your payment records safe
            </h2>
            <p className="mt-2 text-sm leading-6 text-blue-900">
              Keep all your receipts safe after every payment.
            </p>
            <p className="mt-2 text-sm text-blue-800">
              Payment status recorded in your personal planner will
              represent your own report, not confirmation from ESUT.
            </p>
          </section>
        </>
      )}
    </main>
  );
}
