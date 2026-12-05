"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Requirement = {
  id: string;
  requirement_name: string;
  description: string | null;
  is_mandatory: boolean;
  display_order: number;
};

type Props = {
  studentId: string;
  requirements: Requirement[];
  initialCompletedIds: string[];
};

export default function RegistrationChecklist({
  studentId,
  requirements,
  initialCompletedIds,
}: Props) {
  const [completedIds, setCompletedIds] = useState<string[]>(
    initialCompletedIds
  );
  const [savingIds, setSavingIds] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const completedCount = completedIds.length;
  const totalCount = requirements.length;
  const progress =
    totalCount > 0
      ? Math.round((completedCount / totalCount) * 100)
      : 0;

  async function toggleRequirement(requirementId: string) {
    if (savingIds.includes(requirementId)) return;

    const isCurrentlyCompleted = completedIds.includes(requirementId);
    const nextCompleted = !isCurrentlyCompleted;

    setSavingIds((current) => [...current, requirementId]);
    setErrorMessage("");

    const supabase = createClient();

    const statusData = {
      is_completed: nextCompleted,
      completed_at: nextCompleted ? new Date().toISOString() : null,
    };

    try {
      const { data: updatedRecord, error: updateError } = await supabase
        .from("student_checklist_status")
        .update(statusData)
        .eq("student_id", studentId)
        .eq("procedure_requirement_id", requirementId)
        .select("id")
        .maybeSingle();

      if (updateError) throw updateError;

      if (!updatedRecord) {
        const { error: insertError } = await supabase
          .from("student_checklist_status")
          .insert({
            student_id: studentId,
            procedure_requirement_id: requirementId,
            ...statusData,
          });

        if (insertError) throw insertError;
      }

      setCompletedIds((current) =>
        nextCompleted
          ? [...current, requirementId]
          : current.filter((id) => id !== requirementId)
      );
    } catch (error) {
      console.error("Checklist update error:", error);
      setErrorMessage(
        "Could not save your checklist update. Please try again."
      );
    } finally {
      setSavingIds((current) =>
        current.filter((id) => id !== requirementId)
      );
    }
  }

  return (
    <>
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <h2 className="text-xl font-bold">Your progress</h2>
          <span className="font-bold">
            {completedCount}/{totalCount}
          </span>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-blue-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-2 text-right text-sm text-slate-400">
          {progress}% completed
        </p>
      </section>

      {errorMessage && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-800 bg-red-950 p-3 text-sm text-red-300"
        >
          {errorMessage}
        </p>
      )}

      <div className="mt-4 space-y-3">
        {requirements.map((item) => {
          const isCompleted = completedIds.includes(item.id);
          const isSaving = savingIds.includes(item.id);

          return (
            <label
              key={item.id}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:gap-4 sm:p-5"
            >
              <input
                type="checkbox"
                checked={isCompleted}
                disabled={isSaving}
                onChange={() => toggleRequirement(item.id)}
                className="mt-1 h-5 w-5 accent-blue-500"
              />

              <span className="min-w-0 flex-1">
                <span
                  className={`block font-semibold ${
                    isCompleted
                      ? "text-green-400"
                      : "text-white"
                  }`}
                >
                  {item.requirement_name}
                </span>

                {item.description && (
                  <span className="mt-1 block text-sm leading-6 text-slate-400">
                    {item.description}
                  </span>
                )}

                <span className="mt-2 block text-xs text-slate-500">
                  {isSaving
                    ? "Saving..."
                    : isCompleted
                      ? "Completed"
                      : "Not completed"}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      <p className="mt-5 text-xs leading-5 text-slate-500">
        Your checklist records are personal and do not constitute
        university verification.
      </p>
    </>
  );
}