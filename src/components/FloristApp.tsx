"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AssetImage } from "@/components/AssetImage";
import { BouquetPreview } from "@/components/BouquetPreview";
import { FlowerMark } from "@/components/FlowerMark";
import { SettingsPanel } from "@/components/SettingsPanel";
import { formatPaise, formatPhone, formatRequestTime } from "@/lib/format";
import { expandRequestStems, groupRequestStems } from "@/lib/pricing";
import type { BouquetRequest, RequestStatus, ShopData, Wrap } from "@/lib/types";

type Tab = "requests" | "settings";

type StatusFilter = "all" | RequestStatus;

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="m4.5 10.5 3.6 3.6L15.7 6.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RequestCard({
  request,
  wrap,
  onStatusChange,
  notify,
}: {
  request: BouquetRequest;
  wrap: Wrap | null;
  onStatusChange: (request: BouquetRequest) => void;
  notify: (message: string) => void;
}) {
  const [busy, setBusy] = useState<"accepted" | "declined" | null>(null);
  const groups = groupRequestStems(request.stems);
  const stems = expandRequestStems(request.stems);
  const totalStems = request.stems.reduce((sum, stem) => sum + stem.qty, 0);
  const isFinal = request.status !== "pending";

  async function updateStatus(status: "accepted" | "declined") {
    if (isFinal || busy) return;
    setBusy(status);
    try {
      const response = await fetch(`/api/admin/requests/${request.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        request?: BouquetRequest;
        error?: string;
      };
      if (!response.ok || !data.request) {
        notify(data.error ?? "Could not update this request.");
        return;
      }
      onStatusChange(data.request);
    } catch {
      notify("Could not update this request. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  const heading =
    request.status === "pending"
      ? "New request"
      : request.status === "accepted"
        ? "Accepted request"
        : "Declined request";

  return (
    <article
      className="ticket-card"
      data-testid={`request-card-${request.id}`}
      data-status={request.status}
    >
      <div className="flex items-center justify-between gap-3 px-5 pb-3.5 pt-4">
        <h3 className="font-display text-[1.35rem] font-bold tracking-[-0.02em] text-maroon">
          {heading}
        </h3>
        <span className="font-display whitespace-nowrap text-[1.35rem] font-extrabold tracking-[-0.02em] text-maroon">
          {formatPaise(request.totalPaise)}
        </span>
      </div>

      <div className="ticket-divider">
        <span className="ticket-notch ticket-notch-left" aria-hidden="true" />
        <span className="ticket-notch ticket-notch-right" aria-hidden="true" />
      </div>

      <div className="px-5 pb-4 pt-3.5">
        <div className="grid grid-cols-[5.9rem_minmax(0,1fr)] gap-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
          <div>
            <div className="h-[7.4rem] w-full sm:h-[8.8rem]">
              <BouquetPreview stems={stems} wrap={wrap} variant="mini" className="h-full" />
            </div>
            <p className="mt-0.5 text-center text-[0.68rem] font-medium text-ink/60">Preview</p>
          </div>

          <div className="min-w-0">
            <p className="font-display text-[1.05rem] font-bold text-maroon">
              {totalStems} {totalStems === 1 ? "stem" : "stems"}
            </p>
            <ul className="mt-1.5 space-y-1">
              {groups.map((group) => (
                <li key={group.flowerId} className="text-[0.86rem] leading-snug text-maroon">
                  <span className="font-semibold">{group.qty} ×</span> {group.name}
                </li>
              ))}
            </ul>
            <p className="font-display mt-1.5 text-[0.9rem] font-bold text-maroon">
              {request.wrapName}
            </p>
          </div>
        </div>

        {request.cardMessage ? (
          <p className="mt-2.5 text-center font-display text-[1rem] font-medium italic leading-snug text-maroon">
            “{request.cardMessage}”
          </p>
        ) : null}

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[0.72rem] text-ink/60">
          <span className="font-medium text-ink/75">
            For {request.customerName} ·{" "}
            <a className="underline decoration-maroon/20 underline-offset-2" href={`tel:${request.phone}`}>
              {formatPhone(request.phone)}
            </a>
          </span>
          <span>{formatRequestTime(request.createdAt)}</span>
        </div>

        <div className="mt-3">
          {request.status === "pending" ? (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                className="btn-accept"
                onClick={() => void updateStatus("accepted")}
                disabled={Boolean(busy)}
                data-testid={`accept-request-${request.id}`}
              >
                {busy === "accepted" ? "Saving..." : "Accept"}
              </button>
              <button
                type="button"
                className="btn-decline"
                onClick={() => void updateStatus("declined")}
                disabled={Boolean(busy)}
                data-testid={`decline-request-${request.id}`}
              >
                {busy === "declined" ? "Saving..." : "Decline"}
              </button>
            </div>
          ) : request.status === "accepted" ? (
            <button
              type="button"
              className="btn-accept btn-accepted w-full"
              disabled
              data-testid={`accepted-request-${request.id}`}
            >
              <CheckIcon />
              Accepted
            </button>
          ) : (
            <div
              className="flex min-h-[3.25rem] items-center justify-center rounded-full bg-[#f3e5e2] px-4 font-display text-[1.02rem] font-bold text-maroon/75"
              data-testid={`declined-request-${request.id}`}
            >
              Declined
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function FloristApp() {
  const [tab, setTab] = useState<Tab>("requests");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [shop, setShop] = useState<ShopData | null>(null);
  const [requests, setRequests] = useState<BouquetRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [fatal, setFatal] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const loadedRef = useRef(false);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const loadShop = useCallback(async (): Promise<ShopData | null> => {
    const response = await fetch("/api/admin/shop", { cache: "no-store" });
    if (!response.ok) throw new Error("Shop request failed");
    const data = (await response.json()) as ShopData;
    setShop(data);
    return data;
  }, []);

  const refreshRequests = useCallback(async () => {
    const response = await fetch("/api/admin/requests", { cache: "no-store" });
    if (!response.ok) throw new Error("Request list failed");
    const data = (await response.json()) as { requests: BouquetRequest[] };
    setRequests(data.requests);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      await Promise.all([loadShop(), refreshRequests()]);
      loadedRef.current = true;
      setFatal(null);
    } catch {
      if (!loadedRef.current) {
        setFatal("Could not load the florist desk. Check the database connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [loadShop, refreshRequests]);

  useEffect(() => {
    void loadAll();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshRequests().catch(() => undefined);
      }
    }, 5000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshRequests().catch(() => undefined);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [loadAll, refreshRequests]);

  const pendingCount = requests.filter((request) => request.status === "pending").length;
  const filteredRequests = useMemo(
    () =>
      statusFilter === "all"
        ? requests
        : requests.filter((request) => request.status === statusFilter),
    [requests, statusFilter],
  );
  const wrapBySlug = useMemo(() => {
    const map = new Map<string, Wrap>();
    for (const wrap of shop?.wraps ?? []) map.set(wrap.slug, wrap);
    return map;
  }, [shop]);

  function replaceRequest(updated: BouquetRequest) {
    setRequests((previous) =>
      previous.map((request) => (request.id === updated.id ? updated : request)),
    );
    notify(
      updated.status === "accepted"
        ? `Request #${updated.id} accepted.`
        : `Request #${updated.id} declined. Stock returned to the shop.`,
    );
  }

  return (
    <div className="florist-page">
      <header className="florist-arch px-4 pb-5 pt-5 sm:px-6 sm:pb-9 sm:pt-8">
        <div className="relative mx-auto w-full max-w-5xl">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#ffd9d0]/80">
                <FlowerMark className="h-4 w-4" />
                Florist desk
              </p>
              <h1 className="font-display mt-1.5 text-[1.65rem] font-bold leading-none tracking-[-0.025em] text-[#fff8ef] sm:mt-2 sm:text-4xl">
                {shop?.settings.shopName ?? "Sharma Florals"}
              </h1>
              <p className="mt-2 hidden max-w-md text-sm leading-relaxed text-[#ffe9df]/75 sm:block">
                Read each request, accept what you can make, and keep your shop shelf up to date.
              </p>
            </div>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 text-[0.7rem] font-semibold text-[#fff5eb] backdrop-blur transition hover:bg-white/15 sm:px-3.5 sm:text-xs"
            >
              Customer view
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M5 11 11 5M6 5h5v5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>

          <div className="mt-4 flex items-center gap-1 sm:mt-6" role="tablist" aria-label="Florist desk sections">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "requests"}
              className="tab-button"
              onClick={() => setTab("requests")}
              data-testid="tab-requests"
            >
              Requests
              {pendingCount > 0 ? <span className="tab-badge">{pendingCount}</span> : null}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "settings"}
              className="tab-button"
              onClick={() => setTab("settings")}
              data-testid="tab-settings"
            >
              Shop settings
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-20 pt-5 sm:px-6 sm:pt-6">
        {loading ? (
          <div className="space-y-4" data-testid="florist-loading">
            <div className="skeleton h-10 w-52" />
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="skeleton h-96 rounded-[1.7rem]" />
              <div className="skeleton hidden h-96 rounded-[1.7rem] lg:block" />
            </div>
          </div>
        ) : null}

        {!loading && fatal ? (
          <div className="settings-card mx-auto max-w-lg text-center">
            <FlowerMark className="mx-auto h-9 w-9 text-maroon" />
            <p className="mt-3 text-sm leading-relaxed text-ink/75">{fatal}</p>
            <button
              type="button"
              className="btn-primary mt-5"
              onClick={() => {
                setLoading(true);
                setFatal(null);
                void loadAll();
              }}
            >
              Try again
            </button>
          </div>
        ) : null}

        {!loading && !fatal && tab === "requests" ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter requests">
                {(
                  [
                    ["all", "All"],
                    ["pending", "New"],
                    ["accepted", "Accepted"],
                    ["declined", "Declined"],
                  ] as Array<[StatusFilter, string]>
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStatusFilter(value)}
                    className={`min-h-11 rounded-full px-3.5 text-xs font-bold transition ${
                      statusFilter === value
                        ? "bg-maroon text-[#fffaf3] shadow-sm"
                        : "bg-white/60 text-maroon/70 hover:bg-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="hidden text-xs text-ink/50 sm:block">Updates every few seconds</p>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="settings-card py-12 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#f5e4e1] text-maroon">
                  <FlowerMark className="h-7 w-7" />
                </div>
                <h2 className="font-display mt-3 text-xl font-bold text-maroon">
                  {requests.length === 0 ? "No requests yet" : "Nothing in this view"}
                </h2>
                <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-ink/65">
                  {requests.length === 0
                    ? "When a customer sends a bouquet, it will appear here with the full stem list."
                    : "Choose another filter to see the other requests."}
                </p>
              </div>
            ) : (
              <div className="grid items-start gap-5 lg:grid-cols-2">
                {filteredRequests.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    wrap={wrapBySlug.get(request.wrapSlug) ?? null}
                    onStatusChange={replaceRequest}
                    notify={notify}
                  />
                ))}
              </div>
            )}
          </>
        ) : null}

        {!loading && !fatal && tab === "settings" && shop ? (
          <SettingsPanel shop={shop} reloadShop={loadShop} notify={notify} />
        ) : null}
      </main>

      {toast ? (
        <div className="toast" role="status" data-testid="florist-toast">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
