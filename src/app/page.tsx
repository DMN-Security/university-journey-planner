
import Link from "next/link";
import { cacheLife } from "next/cache";

const informationAreas = [
  {
    number: "01",
    title: "Academic Roadmap",
    description:
      "Understand your programme structure, semester courses, credit units and academic topics.",
    label: "Courses & curriculum",
  },
  {
    number: "02",
    title: "Fees & Financial Planning",
    description:
      "Explore itemised university, faculty and departmental fees, payment instructions and personal payment status.",
    label: "Fees & payment guidance",
  },
  {
    number: "03",
    title: "Registration Guide",
    description:
      "Follow registration procedures, understand required documents and keep track of each step.",
    label: "Procedures & requirements",
  },
  {
    number: "04",
    title: "Academic Timeline",
    description:
      "Keep important academic activities, deadlines and upcoming milestones in perspective.",
    label: "Dates & milestones",
  },
];

const journeySteps = [
  {
    number: "01",
    title: "Understand your programme",
    description:
      "Explore your faculty, department, programme and academic structure.",
  },
  {
    number: "02",
    title: "Plan your finances",
    description:
      "Review applicable fees, payment channels and financial requirements.",
  },
  {
    number: "03",
    title: "Prepare your documents",
    description:
      "Understand the documents and requirements needed for registration.",
  },
  {
    number: "04",
    title: "Track your progress",
    description:
      "Use your personal dashboard to monitor checklist and payment status.",
  },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function Home() {
  const currentYear = await getCurrentYear();

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:flex-nowrap sm:px-5 sm:py-4 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#102b4e] text-lg font-bold text-white sm:h-11 sm:w-11">
              UJ
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-[#102b4e] sm:text-base">
                University Journey
              </p>
              <p className="text-xs font-medium tracking-wide text-slate-500">
                PLANNER
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#about" className="transition hover:text-[#174a7e]">
              About
            </a>
            <a href="#information" className="transition hover:text-[#174a7e]">
              Explore information
            </a>
            <a href="#journey" className="transition hover:text-[#174a7e]">
              How it works
            </a>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold text-[#102b4e] transition hover:text-blue-700 sm:text-sm"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-[#102b4e] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#173d69] sm:px-4 sm:py-2.5 sm:text-sm"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#102b4e]">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:gap-12 sm:px-5 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:py-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-100">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              A clearer path through university
            </div>

            <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your university journey,
              <span className="block text-blue-300">
                better understood.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              Make informed decisions about your academic journey. Understand
              what to study, what to prepare, what to pay and what comes next
              before each stage of university life.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a
                href="#information"
                className="rounded-lg bg-white px-6 py-3.5 text-center text-sm font-bold text-[#102b4e] transition hover:bg-blue-50"
              >
                Explore university information
              </a>
              <Link
                href="/register"
                className="rounded-lg border border-white/30 px-6 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Create your account
              </Link>
            </div>

            <p className="mt-6 text-sm text-slate-400">
              Explore available public information without creating an account.
            </p>
          </div>

          {/* Academic information panel */}
          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 shadow-2xl backdrop-blur-sm sm:p-8">
            <div className="flex items-center justify-between border-b border-white/15 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">
                  Pilot institution
                </p>
                <h2 className="mt-2 text-xl font-bold text-white">
                  Enugu State University
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  of Science and Technology (ESUT)
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-xl font-bold text-white">
                E
              </div>
            </div>

            <div className="grid gap-3 py-6 min-[380px]:grid-cols-2 sm:gap-4">
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-xs text-slate-300">Faculty</p>
                <p className="mt-2 text-sm font-semibold text-white">
                  Physical Sciences
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-xs text-slate-300">Department</p>
                <p className="mt-2 text-sm font-semibold text-white">
                  Computer Science
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-xs text-slate-300">Initial academic level</p>
                <p className="mt-2 text-sm font-semibold text-white">
                  100 Level
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-xs text-slate-300">Planning target</p>
                <p className="mt-2 text-sm font-semibold text-white">
                  2027/2028
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-blue-300/20 bg-blue-300/10 p-4">
              <p className="text-sm font-semibold text-blue-100">
                Information before uncertainty
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Academic structures, financial requirements and registration
                guidance brought together in one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust / session notice */}
      <section className="border-b border-amber-200 bg-amber-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 sm:flex-row sm:items-start sm:gap-4 lg:px-8">
          <span className="mt-0.5 text-sm font-bold text-amber-800">
            Important information
          </span>
          <p className="max-w-5xl text-sm leading-6 text-amber-900">
            Available 2026/2027 fee information is provided as a reference for
            planning towards 2027/2028. These amounts are not confirmed
            2027/2028 fees and may change. Applicable academic sessions,
            information status and update dates should always be checked.
          </p>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-14 sm:px-5 sm:py-20 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            About the platform
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#102b4e] sm:text-4xl">
            University information should be easier to understand.
          </h2>
          <p className="mt-5 text-base leading-8 text-slate-600">
            Starting university involves more than gaining admission. Students
            must understand academic expectations, financial obligations,
            administrative procedures and important milestones. University
            Journey Planner brings these areas together to help students
            prepare with greater clarity and confidence.
          </p>
        </div>
      </section>

      {/* Information areas */}
      <section id="information" className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
                Explore the platform
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#102b4e] sm:text-4xl">
                Everything important, organised.
              </h2>
              <p className="mt-4 max-w-2xl leading-7 text-slate-600">
                Explore the essential information that helps you prepare for
                university and navigate each stage.
              </p>
            </div>
            <span className="text-sm font-medium text-slate-500">
              Four key information areas
            </span>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {informationAreas.map((area) => (
              <article
                key={area.number}
                className="group rounded-xl border border-slate-200 bg-[#fafbfd] p-6 transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-blue-700">
                    {area.number}
                  </span>
                  <span className="h-8 w-8 rounded-lg border border-slate-200 bg-white transition group-hover:border-blue-200 group-hover:bg-blue-50" />
                </div>
                <h3 className="mt-8 text-lg font-bold text-[#102b4e]">
                  {area.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {area.description}
                </p>
                <p className="mt-6 border-t border-slate-200 pt-4 text-xs font-semibold uppercase tracking-wide text-blue-700">
                  {area.label}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Journey */}
      <section id="journey" className="mx-auto max-w-7xl px-4 py-14 sm:px-5 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            Your journey
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#102b4e] sm:text-4xl">
            From preparation to progress.
          </h2>
          <p className="mt-4 leading-7 text-slate-600">
            A structured way to understand your responsibilities and keep
            important information within reach.
          </p>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {journeySteps.map((step) => (
            <div key={step.number} className="relative border-t-2 border-blue-200 pt-6">
              <span className="text-sm font-bold tracking-widest text-blue-700">
                STEP {step.number}
              </span>
              <h3 className="mt-4 text-lg font-bold text-[#102b4e]">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#102b4e]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:flex-row sm:items-center sm:gap-8 sm:px-5 sm:py-16 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
              Start with clarity
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              Take control of your university journey.
            </h2>
            <p className="mt-4 leading-7 text-slate-300">
              Explore available information or create an account to organise
              your personal checklist and planning progress.
            </p>
          </div>
          <Link
            href="/register"
            className="shrink-0 rounded-lg bg-white px-6 py-3.5 text-sm font-bold text-[#102b4e] transition hover:bg-blue-50"
          >
            Get started
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-8 lg:px-8">
          <div>
            <p className="font-bold text-[#102b4e]">
              University Journey Planner
            </p>
            <p className="mt-1 text-xs text-slate-500">
              University information. Better preparation. Clearer decisions.
            </p>
          </div>

          <div className="flex gap-5 text-sm text-slate-600">
            <Link href="/login" className="hover:text-blue-700">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-blue-700">
              Register
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-center text-xs text-slate-500">
          © {currentYear} University Journey Planner. Information
          is subject to institutional confirmation and change.
        </div>
      </footer>
    </main>
  );
}
