"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { humanizeApiError } from "@/lib/errorHumanizer";
import {
  ORDER_STATUS_KEYS,
  type AdminCustomerOrder,
  type OrderFilter,
} from "./types";

export function useAdminOrders() {
  const [orders, setOrders] = useState<AdminCustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [filterStatus, setFilterStatus] = useState<OrderFilter>("SEMUA");
  const [highlightedKode, setHighlightedKode] = useState<string | null>(null);

  const load = useCallback(async (opts?: { sync?: boolean; silent?: boolean }) => {
    if (opts?.sync && !opts?.silent) setSyncing(true);
    if (!opts?.silent) setLoadError("");
    try {
      const result = await api.customerOrders.getAll({ sync: opts?.sync });
      setOrders(Array.isArray(result.data) ? result.data : []);
    } catch (cause) {
      if (!opts?.silent) {
        setLoadError(humanizeApiError(cause, "Gagal memuat daftar pesanan masuk."));
      }
    } finally {
      setLoading(false);
      if (opts?.sync && !opts?.silent) setSyncing(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load({ sync: false }).then(() => load({ sync: true, silent: true }));
    if (typeof window !== "undefined") {
      const kode = new URLSearchParams(window.location.search).get("kode")?.trim();
      if (kode) setHighlightedKode(kode);
    }
  }, [load]);

  useEffect(() => {
    let active = true;
    void api.auth.getMe().then((response) => {
      if (active) setIsSuperAdmin(response.data?.peran === "SUPER_ADMIN");
    }).catch(() => {
      if (active) setIsSuperAdmin(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void load({ sync: false, silent: true });
      }
    }, 6000);
    const onFocus = () => void load({ sync: true, silent: true });
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  // Dengarkan event terpadu dari NotificationBellMenu / useNotificationStream (tanpa membuka koneksi SSE ganda)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const onNotif = (evt: Event) => {
      const detail = (evt as CustomEvent<{
        mode?: string;
        notification?: { tipe?: string };
      }>).detail;
      if (detail?.mode && detail.mode !== "admin") return;
      const tipe = String(detail?.notification?.tipe || "").toUpperCase();
      if (tipe === "PEMBAYARAN_LUNAS" || tipe === "PESANAN_BARU") {
        void load({ sync: false, silent: true });
      }
    };

    const onOrderUpdated = (evt: Event) => {
      const detail = (evt as CustomEvent<{ orderId?: number; status?: string }>).detail;
      if (detail?.orderId && detail?.status) {
        setOrders((prev) =>
          prev.map((item) =>
            item.id === detail.orderId ? { ...item, status: detail.status! } : item
          )
        );
      }
      void load({ sync: false, silent: true });
    };

    window.addEventListener("soju:notification", onNotif);
    window.addEventListener("soju:order-updated", onOrderUpdated);
    return () => {
      window.removeEventListener("soju:notification", onNotif);
      window.removeEventListener("soju:order-updated", onOrderUpdated);
    };
  }, [load]);

  const changeStatus = useCallback(
    async (order: AdminCustomerOrder, status: string) => {
      const payKey = String(order.paymentStatus || "UNPAID").toUpperCase();
      const isPaid = payKey === "PAID" || payKey === "SETTLEMENT";
      if (status === "SELESAI" && !isPaid) {
        setActionError(
          `Pesanan ${order.kode} belum terkonfirmasi lunas. Klik "Muat Ulang & Cek Pembayaran" atau tunggu pembayaran lunas sebelum menandai Selesai.`
        );
        return;
      }

      setBusyId(order.id);
      setActionError("");
      try {
        const res = await api.customerOrders.updateStatus(order.id, status);
        if (res?.data && typeof res.data === "object") {
          setOrders((prev) =>
            prev.map((item) =>
              item.id === order.id ? { ...item, ...res.data } : item
            )
          );
        } else {
          setOrders((prev) =>
            prev.map((item) =>
              item.id === order.id ? { ...item, status } : item
            )
          );
        }
        void load({ sync: false, silent: true });
      } catch (cause) {
        setActionError(
          humanizeApiError(cause, "Status pesanan belum dapat diperbarui.")
        );
      } finally {
        setBusyId(null);
      }
    },
    [load]
  );

  const markPaidManually = useCallback(
    async (order: AdminCustomerOrder, payload: { reason: string; reference: string }) => {
      setBusyId(order.id);
      setActionError("");
      try {
        const result = await api.customerOrders.markPaidManually(order.id, payload);
        if (result?.data && typeof result.data === "object") {
          setOrders((prev) => prev.map((item) => item.id === order.id ? { ...item, ...result.data } : item));
        }
        void load({ sync: false, silent: true });
        return true;
      } catch (cause) {
        setActionError(humanizeApiError(cause, "Pelunasan manual gagal dicatat."));
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [load]
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { SEMUA: orders.length };
    for (const s of ORDER_STATUS_KEYS) {
      map[s] = orders.filter((o) => o.status === s).length;
    }
    return map;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (filterStatus === "SEMUA") return orders;
    return orders.filter((o) => o.status === filterStatus);
  }, [orders, filterStatus]);

  return {
    orders,
    filteredOrders,
    counts,
    loading,
    syncing,
    loadError,
    actionError,
    setActionError,
    busyId,
    isSuperAdmin,
    filterStatus,
    setFilterStatus,
    highlightedKode,
    load,
    changeStatus,
    markPaidManually,
  };
}
