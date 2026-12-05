
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  feeId: string;
  initialStatus: "paid" | "outstanding";
  isLoggedIn: boolean;
};

export default function FeePaymentTracker({
  feeId,
  initialStatus,
  isLoggedIn,
}: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function updateStatus(
    newStatus: "paid" | "outstanding"
  ) {
    setSaving(true);
    setMessage("");

    const supabase = createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Please sign in to update your payment status.");
      setSaving(false);
      return;
    }

    const { data: updatedRows, error: updateError } = await supabase
      .from("student_fee_status")
      .update({ payment_status: newStatus })
      .eq("student_id", user.id)
      .eq("session_fee_id", feeId)
      .select("id");

    if (updateError) {
      console.error("Fee status update error:", updateError);
      setMessage(`Save failed: ${updateError.message}`);
      setSaving(false);
      return;
    }

    if (!updatedRows || updatedRows.length === 0) {
      const { error: insertError } = await supabase
        .from("student_fee_status")
        .insert({
          student_id: user.id,
          session_fee_id: feeId,
          payment_status: newStatus,
        });

      if (insertError) {
        console.error("Fee status insert error:", insertError);
        setMessage(`Save failed: ${insertError.message}`);
        setSaving(false);
        return;
      }
    }

    setStatus(newStatus);
    setMessage("Your personal payment status has been saved.");
    setSaving(false);
  }

  if (!isLoggedIn) {
    return (
      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-600">
          Sign in to track your payment status.
        </p>
        <a
          href="/login"
          className="mt-2 inline-block text-sm font-semibold text-blue-700 underline"
        >
          Sign in
        </a>
      </div>
    );
  }

  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <p className="mb-2 text-xs font-semibold uppercase text-slate-500">
        My payment status
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => updateStatus("outstanding")}
          className={`rounded-lg border px-4 py-2 text-sm font-medium ${
            status === "outstanding"
              ? "border-amber-500 bg-amber-50 text-amber-900"
              : "border-slate-200 text-slate-600"
          }`}
        >
          Outstanding
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => updateStatus("paid")}
          className={`rounded-lg border px-4 py-2 text-sm font-medium ${
            status === "paid"
              ? "border-green-600 bg-green-50 text-green-800"
              : "border-slate-200 text-slate-600"
          }`}
        >
          Paid
        </button>
      </div>

      {saving && (
        <p className="mt-2 text-xs text-slate-500">Saving...</p>
      )}

      {message && (
        <p className="mt-2 text-xs text-slate-600">{message}</p>
      )}

      <p className="mt-2 text-xs text-slate-500">
        This is your personal record, not university payment confirmation.
      </p>
    </div>
  );
}
