"use client";

import { useState, type FormEvent } from "react";
import type { AdminCustomerOrder } from "./types";
import { formatOrderMoney } from "./types";

interface ManualPaymentDialogProps {
  order: AdminCustomerOrder;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onClearError: () => void;
  onSubmit: (payload: { reason: string; reference: string }) => Promise<boolean>;
}

export function ManualPaymentDialog({
  order,
  busy,
  error,
  onCancel,
  onClearError,
  onSubmit,
}: ManualPaymentDialogProps) {
  const [reference, setReference] = useState("");
  const [reason, setReason] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = await onSubmit({ reason: reason.trim(), reference: reference.trim() });
    if (saved) onCancel();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="manual-payment-title"
        onSubmit={(event) => void handleSubmit(event)}
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
      >
        <h2 id="manual-payment-title" className="text-lg font-bold text-ink">
          Konfirmasi pelunasan manual
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Pesanan <strong>{order.kode}</strong> dengan total <strong>{formatOrderMoney(order.total)}</strong>.
          Lanjutkan hanya setelah pembayaran benar-benar diterima dan diverifikasi di luar Midtrans.
        </p>

        <label className="mt-4 grid gap-1.5 text-sm font-semibold text-ink">
          Referensi pembayaran
          <input
            required
            minLength={3}
            maxLength={120}
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            placeholder="Nomor referensi transfer atau catatan penerimaan tunai"
            className="h-11 rounded-lg border border-line px-3 font-normal"
          />
        </label>
        <label className="mt-3 grid gap-1.5 text-sm font-semibold text-ink">
          Alasan / catatan verifikasi
          <textarea
            required
            minLength={5}
            maxLength={500}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Jelaskan bagaimana pembayaran diverifikasi"
            rows={3}
            className="rounded-lg border border-line p-3 font-normal"
          />
        </label>

        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
          Tindakan ini mencatat pembayaran sebagai manual, membuat transaksi pemasukan, dan merekam Super Admin serta catatannya di audit. Status proses pesanan tidak berubah dan status Midtrans tidak diperbarui.
        </p>
        {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
            <div>{error}</div>
            <button type="button" onClick={onClearError} className="mt-1 font-semibold underline">
              Tutup pesan
            </button>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="h-10 rounded-lg border border-line px-4 text-sm font-semibold text-ink disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={busy || reason.trim().length < 5 || reference.trim().length < 3}
            className="h-10 rounded-lg bg-amber-600 px-4 text-sm font-bold text-white disabled:opacity-60"
          >
            {busy ? "Mencatat pembayaran…" : "Konfirmasi lunas manual"}
          </button>
        </div>
      </form>
    </div>
  );
}
