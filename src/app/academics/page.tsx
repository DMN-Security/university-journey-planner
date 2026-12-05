
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export default function AcademicsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f8fa]">
          <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-5 lg:px-8">
              <Link href="/" className="text-lg font-bold text-[#102b4e]">
                University Journey Planner
              </Link>
            </div>
          </header>
          <section className="bg-[#102b4e] px-4 py-12 text-white sm:px-5 sm:py-14 lg:py-20">
            <div className="mx-auto max-w-7xl">
              <h1 className="text-3xl font-bold sm:text-5xl">
                Academic Roadmap
              </h1>
              <p role="status" className="mt-4 text-slate-300">
                Loading academic information...
              </p>
            </div>
          </section>
        </main>
      }
    >
      <AcademicsContent />
    </Suspense>
  );
}

async function AcademicsContent() {
  await io();
  const supabase = await createClient();

  const { data: university, error: universityError } = await supabase
    .from("universities")
    .select(`
      id,
      name,
      acronym,
      faculties (
        id,
        name,
        departments (
          id,
          name,
          programmes (
            id,
            name,
            academic_levels (
              id,
              display_name,
              level_code,
              sequence_number
            )
          )
        )
      )
    `)
    .eq("acronym", "ESUT")
    .eq("is_active", true)
    .maybeSingle();

  if (universityError || !university) {
    return (
      <main className="min-h-screen px-5 py-20">
        <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-8">
          <h1 className="text-xl font-bold text-[#102b4e]">
            Academic information unavailable
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            We couldn't retrieve the university information. Please try again
            later.
          </p>
          <Link href="/" className="mt-5 inline-block text-sm font-semibold text-blue-700">
            Return home
          </Link>
        </div>
      </main>
    );
  }

  const faculty = university.faculties.find(
    (item: any) => item.name === "Faculty of Physical Sciences"
  );

  const department = faculty?.departments.find(
    (item: any) => item.name === "Department of Computer Science"
  );

  const programme = department?.programmes.find(
    (item: any) => item.name === "Computer Science"
  );

  const level = programme?.academic_levels.find(
    (item: any) => item.level_code === "100L"
  );

  if (!faculty || !department || !programme || !level) {
    return (
      <main className="min-h-screen px-5 py-20">
        <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-8">
          <h1 className="text-xl font-bold text-[#102b4e]">
            Academic programme not found
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            The Computer Science 100 Level structure is not currently available.
          </p>
        </div>
      </main>
    );
  }

  const { data: programmeSessions, error: sessionError } = await supabase
    .from("programme_sessions")
    .select(`
      id,
      academic_sessions!inner (
        id,
        session_name,
        is_active
      ),
      semesters (
        id,
        semester_number,
        semester_name
      )
    `)
    .eq("programme_id", programme.id)
    .eq("academic_level_id", level.id)
    .eq("academic_sessions.session_name", "2026/2027");

  if (sessionError || !programmeSessions?.length) {
    return (
      <main className="min-h-screen px-5 py-20">
        <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-8">
          <h1 className="text-xl font-bold text-[#102b4e]">
            Academic session unavailable
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            We couldn't retrieve the published academic structure.
          </p>
        </div>
      </main>
    );
  }

  const semesters = programmeSessions.flatMap(
    (item) => item.semesters
  );

  const semesterResults = await Promise.all(
    semesters.map(async (semester) => {
      const { data, error } = await supabase
        .from("course_offerings")
        .select(`
          id,
          credit_units,
          requirement_type,
          courses!inner (
            course_code,
            course_title,
            description
          ),
          course_topics (
            id,
            topic_title,
            sequence_number
          )
        `)
        .eq("semester_id", semester.id)
        .eq("publication_status", "published");

      const courses = (data ?? [])
        .map((offering) => ({
          ...offering,
          courses: Array.isArray(offering.courses)
            ? offering.courses[0]
            : offering.courses,
          topics: [...(offering.course_topics ?? [])].sort(
            (a, b) => a.sequence_number - b.sequence_number
          ),
        }))
        .filter((offering) => offering.courses)
        .sort((a, b) =>
          a.courses.course_code.localeCompare(b.courses.course_code)
        );

      return {
        semester,
        courses,
        error,
      };
    })
  );

  const totalCourses = semesterResults.reduce(
    (total, item) => total + item.courses.length,
    0
  );

  const totalUnits = semesterResults.reduce(
    (total, item) =>
      total +
      item.courses.reduce(
        (sum, course) => sum + course.credit_units,
        0
      ),
    0
  );

  return (
    <main className="min-h-screen bg-[#f7f8fa]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-5 lg:px-8">
          <Link href="/" className="text-lg font-bold text-[#102b4e]">
            University Journey Planner
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link href="/" className="text-slate-600 hover:text-blue-700">
              Home
            </Link>
            <Link href="/login" className="text-slate-600 hover:text-blue-700">
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <section className="bg-[#102b4e] px-4 py-12 text-white sm:px-5 sm:py-14 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold text-blue-300">
            ACADEMIC INFORMATION / {university.acronym}
          </p>

          <h1 className="mt-4 text-3xl font-bold sm:text-5xl">
            Academic Roadmap
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            Explore your programme structure, semester courses, credit units
            and available course topics.
          </p>

          <div className="mt-8 flex flex-wrap gap-2 text-sm">
            <span className="rounded-lg bg-white/10 px-4 py-2">
              {faculty.name}
            </span>
            <span className="rounded-lg bg-white/10 px-4 py-2">
              {department.name}
            </span>
            <span className="rounded-lg bg-white/10 px-4 py-2">
              {level.display_name}
            </span>
          </div>
        </div>
      </section>

      <section className="border-b border-amber-200 bg-amber-50 px-4 py-4 sm:px-5 sm:py-5">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold text-amber-900">
            Academic session: 2026/2027 — Reference information
          </p>
          <p className="mt-2 text-sm leading-6 text-amber-800">
            This is the available reference academic structure. It has not
            been confirmed as the official 2027/2028 curriculum. Check with
            the university for approved updates.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-5 sm:py-12 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-500">Published courses</p>
            <p className="mt-2 text-3xl font-bold text-[#102b4e]">
              {totalCourses}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-500">Total credit units</p>
            <p className="mt-2 text-3xl font-bold text-[#102b4e]">
              {totalUnits}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-500">Academic semesters</p>
            <p className="mt-2 text-3xl font-bold text-[#102b4e]">
              {semesterResults.length}
            </p>
          </div>
        </div>

        <div className="mt-14">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Programme structure
            </p>
            <h2 className="mt-3 text-2xl font-bold text-[#102b4e]">
              {programme.name}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {level.display_name} · {university.name}
            </p>
          </div>

          <div className="space-y-10">
            {semesterResults.map(({ semester, courses, error }) => {
              const semesterUnits = courses.reduce(
                (sum, course) => sum + course.credit_units,
                0
              );

              return (
                <section key={semester.id}>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold text-[#102b4e]">
                        {semester.semester_name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {courses.length} published courses
                      </p>
                    </div>

                    <span className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800">
                      {semesterUnits} credit units
                    </span>
                  </div>

                  {error ? (
                    <p className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                      Course information could not be loaded for this semester.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {courses.map((course) => (
                        <details
                          key={course.id}
                          className="group rounded-xl border border-slate-200 bg-white"
                        >
                          <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-4 p-5">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold tracking-wide text-blue-700">
                                {course.courses.course_code}
                              </p>
                              <h4 className="mt-1 font-semibold text-[#102b4e]">
                                {course.courses.course_title}
                              </h4>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="rounded-md bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
                                {course.credit_units} units
                              </span>
                              <span className="text-xs text-slate-400 transition group-open:rotate-180">
                                ▼
                              </span>
                            </div>
                          </summary>

                          <div className="border-t border-slate-100 px-5 py-5">
                            <div className="flex flex-wrap gap-2">
                              <span className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800">
                                {course.requirement_type}
                              </span>
                              <span className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                                {course.credit_units} credit units
                              </span>
                            </div>

                            {course.courses.description && (
                              <p className="mt-4 text-sm leading-7 text-slate-600">
                                {course.courses.description}
                              </p>
                            )}

                            <h5 className="mt-5 text-sm font-bold text-[#102b4e]">
                              Course topics
                            </h5>

                            {course.topics.length > 0 ? (
                              <ol className="mt-3 space-y-2">
                                {course.topics.map((topic) => (
                                  <li
                                    key={topic.id}
                                    className="flex gap-3 text-sm leading-6 text-slate-600"
                                  >
                                    <span className="font-semibold text-blue-700">
                                      {topic.sequence_number}.
                                    </span>
                                    {topic.topic_title}
                                  </li>
                                ))}
                              </ol>
                            ) : (
                              <p className="mt-3 text-sm text-slate-500">
                                Course topics have not yet been published.
                              </p>
                            )}
                          </div>
                        </details>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white px-5 py-8">
        <div className="mx-auto max-w-7xl text-sm text-slate-500">
          University Journey Planner · Academic information is subject to
          institutional confirmation and change.
        </div>
      </footer>
    </main>
  );
}
