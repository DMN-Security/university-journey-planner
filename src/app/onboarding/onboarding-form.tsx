
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Option = {
  id: string;
  name?: string;
  display_name?: string;
  session_name?: string;
};

type Props = {
  universities: Option[];
  programmes: Option[];
  academicLevels: Option[];
  academicSessions: Option[];
  displayName: string;
};

export default function OnboardingForm({
  universities,
  programmes,
  academicLevels,
  academicSessions,
  displayName,
}: Props) {
  const router = useRouter();

  const [universityId, setUniversityId] = useState("");
  const [programmeId, setProgrammeId] = useState("");
  const [academicLevelId, setAcademicLevelId] = useState("");
  const [academicSessionId, setAcademicSessionId] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (
      !universityId ||
      !programmeId ||
      !academicLevelId ||
      !academicSessionId
    ) {
      setMessage("Please complete all selections.");
      return;
    }

    setSaving(true);

    const supabase = createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Your session has expired. Please sign in again.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("student_profiles")
      .insert({
        student_id: user.id,
        university_id: universityId,
        programme_id: programmeId,
        academic_level_id: academicLevelId,
        academic_session_id: academicSessionId,
        display_name: displayName,
        onboarding_completed: true,
      });

    if (error) {
      console.error("Profile creation error:", error);
      setMessage(`Unable to create your profile: ${error.message}`);
      setSaving(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5 sm:mt-8 sm:space-y-6">
      <div>
        <label htmlFor="university" className="mb-2 block text-sm font-medium">
          University
        </label>
        <select
          id="university"
          value={universityId}
          onChange={(e) => setUniversityId(e.target.value)}
          required
          className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
        >
          <option value="">Select your university</option>
          {universities.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="programme" className="mb-2 block text-sm font-medium">
          Programme
        </label>
        <select
          id="programme"
          value={programmeId}
          onChange={(e) => setProgrammeId(e.target.value)}
          required
          className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
        >
          <option value="">Select your programme</option>
          {programmes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="level" className="mb-2 block text-sm font-medium">
          Academic level
        </label>
        <select
          id="level"
          value={academicLevelId}
          onChange={(e) => setAcademicLevelId(e.target.value)}
          required
          className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
        >
          <option value="">Select your level</option>
          {academicLevels.map((item) => (
            <option key={item.id} value={item.id}>
              {item.display_name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="session" className="mb-2 block text-sm font-medium">
          Academic session
        </label>
        <select
          id="session"
          value={academicSessionId}
          onChange={(e) => setAcademicSessionId(e.target.value)}
          required
          className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
        >
          <option value="">Select your academic session</option>
          {academicSessions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.session_name}
            </option>
          ))}
        </select>
      </div>

      {message && (
        <p role="alert" className="text-sm text-red-400">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Creating your profile..." : "Create student profile"}
      </button>
    </form>
  );
}
