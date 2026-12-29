"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AssetImage, flowerFallback } from "@/components/AssetImage";
import { BouquetPreview } from "@/components/BouquetPreview";
import { FlowerMark } from "@/components/FlowerMark";
import { formatPaise } from "@/lib/format";
import {
  canSend,
  clampStockQty,
  expandRequestStems,
  previewLabel,
  priceSummary,
} from "@/lib/pricing";
import type { BouquetRequest, Flower, PreviewStem, ShopData, Wrap } from "@/lib/types";

type Step = "arrange" | "details" | "sent";

type ShopResponse = ShopData & { version?: string };

type FormErrors = {
  name?: string;
  phone?: string;
  message?: string;
  wrap?: string;
  form?: string;
};

function buildPreviewStems(flowers: Flower[], cart: Record<number, number>): PreviewStem[] {
  return flowers.flatMap((flower) => {
    const qty = cart[flower.id] ?? 0;
    return Array.from({ length: qty }, (_, index) => ({
      key: `flower-${flower.id}-${index}`,
      flowerId: flower.id,
      name: flower.name,
      imageUrl: flower.imageUrl,
      role: flower.role,
      pricePaise: flower.pricePaise,
    }));
  });
}

function wrapStyle(wrap: Wrap | null): CSSProperties {
  return {
    "--bg-from": wrap?.bgFrom ?? "#FFF6EC",
    "--bg-to": wrap?.bgTo ?? "#F6C9C2",
  } as CSSProperties;
}

export function CustomerBuilder() {
  const [shop, setShop] = useState<ShopData | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("arrange");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [history, setHistory] = useState<number[]>([]);
  const [selectedFlowerId, setSelectedFlowerId] = useState<number | null>(null);
  const [wrapId, setWrapId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [cardMessage, setCardMessage] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  const [sentRequest, setSentRequest] = useState<BouquetRequest | null>(null);
  const hasLoadedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const stepRef = useRef<Step>("arrange");
  const shopVersionRef = useRef<string | null>(null);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const refreshShop = useCallback(async () => {
    try {
      const response = await fetch("/api/shop", { cache: "no-store" });
      if (!response.ok) throw new Error("Shop request failed");
      const data = (await response.json()) as ShopResponse;
      hasLoadedRef.current = true;
      shopVersionRef.current = data.version ?? null;
      setFatal(null);
      setShop(data);

      setCart((previous) => {
        let changed = false;
        const next: Record<number, number> = {};
        for (const flower of data.flowers) {
          const oldQty = previous[flower.id] ?? 0;
          if (oldQty <= 0) continue;
          const nextQty = clampStockQty(oldQty, flower.stock);
          if (nextQty !== oldQty) changed = true;
          if (nextQty > 0) next[flower.id] = nextQty;
        }
        const oldIds = Object.keys(previous);
        if (oldIds.some((id) => !(Number(id) in next))) changed = true;
        if (changed) {
          if (stepRef.current !== "sent") {
            window.setTimeout(() => showToast("Stock changed. Your bouquet was updated."), 0);
          }
          return next;
        }
        return previous;
      });

      setWrapId((previous) =>
        data.wraps.some((wrap) => wrap.id === previous) ? previous : (data.wraps[0]?.id ?? null),
      );
      setSelectedFlowerId((previous) =>
        data.flowers.some((flower) => flower.id === previous)
          ? previous
          : (data.flowers[0]?.id ?? null),
      );
    } catch {
      if (!hasLoadedRef.current) {
        setFatal("We could not open the shop. Please check your connection and try again.");
      }
    }
  }, [showToast]);

  const refreshShopIfChanged = useCallback(async () => {
    if (!shopVersionRef.current) {
      await refreshShop();
      return;
    }
    try {
      const response = await fetch("/api/shop/version", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { version?: string };
      if (data.version && data.version !== shopVersionRef.current) {
        await refreshShop();
      }
    } catch {
      // Keep the current shop data. The next poll will try again.
    }
  }, [refreshShop]);

  useEffect(() => {
    void refreshShop();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshShopIfChanged();
    }, 5000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void refreshShopIfChanged();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [refreshShop, refreshShopIfChanged]);

  const flowers = shop?.flowers ?? [];
  const wraps = shop?.wraps ?? [];
  const selectedWrap = wraps.find((wrap) => wrap.id === wrapId) ?? wraps[0] ?? null;
  const selectedFlower =
    flowers.find((flower) => flower.id === selectedFlowerId) ?? flowers[0] ?? null;

  const lines = useMemo(
    () => flowers.map((flower) => ({ pricePaise: flower.pricePaise, qty: cart[flower.id] ?? 0 })),
    [flowers, cart],
  );
  const summary = useMemo(
    () => priceSummary(lines, shop?.settings.arrangingFeePaise ?? 0),
    [lines, shop?.settings.arrangingFeePaise],
  );
  const previewStems = useMemo(() => buildPreviewStems(flowers, cart), [flowers, cart]);
  const totalStems = summary.stemCount;
  const maxReached = shop ? totalStems >= shop.settings.maxStems : false;
  const canContinue = shop ? canSend(totalStems, shop.settings.minStems, shop.settings.maxStems) : false;
  const hasUndo = history.some((id) => (cart[id] ?? 0) > 0);

  function addFlower(flower: Flower) {
    if (!shop) return;
    if (totalStems >= shop.settings.maxStems) {
      showToast(`A bouquet can have up to ${shop.settings.maxStems} stems.`);
      return;
    }
    const currentQty = cart[flower.id] ?? 0;
    if (currentQty >= flower.stock) {
      showToast(`${flower.name} is out of stock.`);
      return;
    }
    setCart((previous) => ({ ...previous, [flower.id]: (previous[flower.id] ?? 0) + 1 }));
    setHistory((previous) => [...previous, flower.id]);
    setSelectedFlowerId(flower.id);
  }

  function undoLast() {
    for (let index = history.length - 1; index >= 0; index -= 1) {
      const flowerId = history[index];
      if ((cart[flowerId] ?? 0) > 0) {
        setHistory(history.slice(0, index));
        setCart((previous) => {
          const next = { ...previous };
          const qty = (next[flowerId] ?? 0) - 1;
          if (qty <= 0) delete next[flowerId];
          else next[flowerId] = qty;
          return next;
        });
        return;
      }
    }
    setHistory([]);
  }

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};
    const cleanName = customerName.trim();
    const digits = phone.replace(/\D/g, "");

    if (cleanName.length < 2) {
      nextErrors.name = "Add your name so the florist knows who to ask for.";
    }
    if (!/^[6-9]\d{9}$/.test(digits)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number.";
    }
    if (cardMessage.trim().length > 180) {
      nextErrors.message = "Keep the card message below 180 characters.";
    }
    if (!selectedWrap) {
      nextErrors.wrap = "Choose a wrap.";
    }
    if (!shop || !canSend(totalStems, shop.settings.minStems, shop.settings.maxStems)) {
      nextErrors.form = "Your bouquet changed. Go back and check the stems.";
    }
    return nextErrors;
  }

  async function sendRequest() {
    if (sending || !shop) return;
    const nextErrors = validateForm();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !selectedWrap) return;

    const stems = flowers
      .map((flower) => ({ flowerId: flower.id, qty: cart[flower.id] ?? 0 }))
      .filter((line) => line.qty > 0);

    setSending(true);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone,
          cardMessage: cardMessage.trim(),
          wrapId: selectedWrap.id,
          stems,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        request?: BouquetRequest;
        error?: string;
      };

      if (!response.ok || !data.request) {
        setErrors({ form: data.error ?? "Could not send the request. Please try again." });
        void refreshShop();
        return;
      }

      setSentRequest(data.request);
      setStep("sent");
      void refreshShop();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrors({ form: "Could not send the request. Please check your connection and try again." });
    } finally {
      setSending(false);
    }
  }

  function startAnother() {
    setStep("arrange");
    setSentRequest(null);
    setCart({});
    setHistory([]);
    setCardMessage("");
    setCustomerName("");
    setPhone("");
    setErrors({});
    setWrapId(wraps[0]?.id ?? null);
    void refreshShop();
  }

  if (fatal) {
    return (
      <div className="customer-viewport" style={wrapStyle(null)}>
        <div className="customer-shell">
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <FlowerMark className="h-10 w-10 text-maroon" />
            <h1 className="font-display mt-4 text-2xl font-bold text-maroon">Sharma Florals</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">{fatal}</p>
            <button
              type="button"
              className="btn-primary mt-6"
              onClick={() => {
                setFatal(null);
                void refreshShop();
              }}
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="customer-viewport" style={wrapStyle(null)}>
        <div className="customer-shell" data-testid="customer-loading">
          <header className="px-5 pb-2 pt-6 text-center">
            <div className="brand-row">
              <FlowerMark className="brand-mark" />
              Sharma Florals
            </div>
            <div className="skeleton mx-auto mt-5 h-10 w-72 max-w-full" />
          </header>
          <div className="flex flex-1 items-center justify-center">
            <div className="skeleton h-64 w-64 rounded-full opacity-60" />
          </div>
          <div className="sheet">
            <div className="skeleton mx-auto h-16 w-16" />
            <div className="skeleton mx-auto mt-5 h-5 w-48" />
            <div className="skeleton mx-auto mt-3 h-4 w-36" />
          </div>
        </div>
      </div>
    );
  }

  const showingSent = step === "sent" && sentRequest !== null;
  const sentStems = sentRequest ? expandRequestStems(sentRequest.stems) : [];
  const sentWrap = sentRequest
    ? wraps.find((wrap) => wrap.id === sentRequest.wrapId) ?? selectedWrap
    : selectedWrap;
  const sentStemCount = sentRequest
    ? sentRequest.stems.reduce((sum, stem) => sum + stem.qty, 0)
    : 0;
  const displayStems = showingSent ? sentStems : previewStems;
  const displayWrap = showingSent ? sentWrap : selectedWrap;
  const displayStemCount = showingSent ? sentStemCount : totalStems;
  const displayTotalPaise = showingSent ? sentRequest.totalPaise : summary.totalPaise;

  return (
    <div className="customer-viewport" style={wrapStyle(displayWrap)}>
      <div className="customer-shell" style={wrapStyle(displayWrap)}>
        <header className="px-4 pb-1 pt-5 text-center sm:pt-7">
          <div className="brand-row">
            <FlowerMark className="brand-mark" />
            {shop.settings.shopName}
          </div>
          <div className="price-pill mt-3" data-testid="stem-pill" aria-live="polite">
            <span data-testid="pill-stems">
              {displayStemCount} {displayStemCount === 1 ? "stem" : "stems"}
            </span>
            <span className="pill-sep" aria-hidden="true">
              ·
            </span>
            <span data-testid="pill-mode">{previewLabel(displayStemCount)}</span>
            <span className="pill-sep" aria-hidden="true">
              ·
            </span>
            <span className="pill-price" data-testid="pill-price">
              {formatPaise(displayTotalPaise)}
            </span>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col">
          <div className="relative min-h-[17.5rem] flex-1 px-1 pt-1 sm:px-4">
            <BouquetPreview
              stems={displayStems}
              wrap={displayWrap}
              emptyHint={displayStems.length === 0}
              className="bouquet-stage--fill"
            />
          </div>

          {step === "arrange" ? (
            <section className="sheet" aria-label="Choose flowers">
              <div className="sheet-grip" />
              {flowers.length > 0 ? (
                <>
                  <div className="flower-rail no-scrollbar" role="group" aria-label="Available flowers">
                    {flowers.map((flower) => {
                      const qty = cart[flower.id] ?? 0;
                      const disabled = maxReached || qty >= flower.stock;
                      return (
                        <div className="flower-chip-wrap" key={flower.id}>
                          <button
                            type="button"
                            className="flower-chip"
                            aria-pressed={selectedFlower?.id === flower.id}
                            aria-label={`Add ${flower.name}, ${formatPaise(flower.pricePaise)} each`}
                            disabled={disabled}
                            onClick={() => addFlower(flower)}
                            data-testid={`flower-chip-${flower.slug}`}
                          >
                            <span className={`flower-chip-circle chip-bg-${flower.role}`}>
                              <AssetImage
                                src={flower.imageUrl}
                                fallback={flowerFallback(flower.role)}
                                alt=""
                              />
                            </span>
                            <span className="flower-chip-plus" aria-hidden="true">
                              +
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <p className="selected-caption" data-testid="selected-caption">
                    {selectedFlower ? (
                      <>
                        {selectedFlower.name} · {formatPaise(selectedFlower.pricePaise)} each
                      </>
                    ) : (
                      "Pick a flower to begin"
                    )}
                  </p>
                  <p className="fee-caption" data-testid="fee-caption">
                    Arranging and wrap {formatPaise(shop.settings.arrangingFeePaise)}
                  </p>
                  {maxReached ? (
                    <p className="mt-1 text-center text-xs font-semibold text-maroon/70">
                      Maximum {shop.settings.maxStems} stems reached.
                    </p>
                  ) : null}

                  <div className="mt-4 flex items-center gap-2 px-5">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={undoLast}
                      disabled={!hasUndo}
                      data-testid="undo-button"
                    >
                      Undo
                    </button>
                    <button
                      type="button"
                      className="btn-primary flex-1"
                      onClick={() => {
                        setErrors({});
                        setStep("details");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      disabled={!canContinue}
                      data-testid="continue-button"
                    >
                      Continue
                    </button>
                  </div>
                </>
              ) : (
                <div className="px-6 pb-5 pt-3 text-center">
                  <p className="font-display text-xl font-bold text-maroon">
                    Fresh flowers are on their way.
                  </p>
                  <p className="mt-1 text-sm text-maroon/70">
                    The shop is restocking. Please check back in a little while.
                  </p>
                  <button type="button" className="btn-soft mt-4" onClick={() => void refreshShop()}>
                    Refresh
                  </button>
                </div>
              )}
            </section>
          ) : null}

          {step === "details" ? (
            <section className="sheet fade-up" aria-label="Finish your request">
              <div className="sheet-grip" />
              <div className="px-5 pt-1">
                <button
                  type="button"
                  className="btn-ghost -ml-3"
                  onClick={() => {
                    setErrors({});
                    setStep("arrange");
                  }}
                  data-testid="back-to-flowers"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M10 3.5 5.5 8 10 12.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Back to flowers
                </button>

                <h2 className="font-display mt-1 text-[1.65rem] font-bold leading-tight tracking-[-0.02em] text-maroon">
                  Almost ready
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink/65">
                  Pick a wrap and add a note for the card.
                </p>

                <div className="mt-4">
                  <p className="field-label">Wrap</p>
                  <div className="wrap-options no-scrollbar" role="group" aria-label="Choose a wrap">
                    {wraps.map((wrap) => (
                      <button
                        key={wrap.id}
                        type="button"
                        className="wrap-option"
                        aria-pressed={selectedWrap?.id === wrap.id}
                        onClick={() => setWrapId(wrap.id)}
                        data-testid={`wrap-option-${wrap.slug}`}
                        style={
                          {
                            "--swatch-from": wrap.bgFrom,
                            "--swatch-to": wrap.bgTo,
                          } as CSSProperties
                        }
                      >
                        <span className="wrap-option-swatch">
                          <AssetImage
                            src={wrap.frontImage}
                            fallback="/fallback/wrap-front.svg"
                            alt=""
                          />
                        </span>
                        {wrap.name}
                      </button>
                    ))}
                  </div>
                  {errors.wrap ? <p className="field-error">{errors.wrap}</p> : null}
                </div>

                <div className="mt-3">
                  <label htmlFor="card-message" className="field-label">
                    Card message <span className="normal-case tracking-normal opacity-65">(optional)</span>
                  </label>
                  <textarea
                    id="card-message"
                    className="field"
                    placeholder="Happy birthday, Mum!"
                    maxLength={180}
                    value={cardMessage}
                    onChange={(event) => {
                      setCardMessage(event.target.value);
                      if (errors.message) setErrors((previous) => ({ ...previous, message: undefined }));
                    }}
                    data-testid="card-message"
                  />
                  <div className="mt-1 flex justify-between text-[0.68rem] text-maroon/50">
                    <span>Written on the card by hand.</span>
                    <span>{cardMessage.length}/180</span>
                  </div>
                  {errors.message ? <p className="field-error">{errors.message}</p> : null}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3">
                  <div>
                    <label htmlFor="customer-name" className="field-label">
                      Your name
                    </label>
                    <input
                      id="customer-name"
                      className="field"
                      type="text"
                      placeholder="Aarav Sharma"
                      autoComplete="name"
                      maxLength={80}
                      value={customerName}
                      onChange={(event) => {
                        setCustomerName(event.target.value);
                        if (errors.name) setErrors((previous) => ({ ...previous, name: undefined }));
                      }}
                      aria-invalid={Boolean(errors.name)}
                      data-testid="customer-name"
                    />
                    {errors.name ? <p className="field-error">{errors.name}</p> : null}
                  </div>
                  <div>
                    <label htmlFor="customer-phone" className="field-label">
                      Phone number
                    </label>
                    <input
                      id="customer-phone"
                      className="field"
                      type="tel"
                      inputMode="numeric"
                      placeholder="98765 43210"
                      autoComplete="tel"
                      maxLength={14}
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value.replace(/[^\d\s-]/g, "").slice(0, 14));
                        if (errors.phone) setErrors((previous) => ({ ...previous, phone: undefined }));
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      data-testid="customer-phone"
                    />
                    {errors.phone ? <p className="field-error">{errors.phone}</p> : null}
                  </div>
                </div>

                <div className="mt-4 rounded-[1.25rem] bg-[#f8eee3] px-4 py-3 text-sm text-maroon">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-maroon/70">
                      {totalStems} {totalStems === 1 ? "stem" : "stems"}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatPaise(summary.subtotalPaise)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-3">
                    <span className="text-maroon/70">Arranging and wrap</span>
                    <span className="font-semibold tabular-nums">
                      {formatPaise(summary.feePaise)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3 border-t border-maroon/10 pt-2">
                    <span className="font-display text-base font-bold">Total</span>
                    <span
                      className="font-display text-lg font-extrabold tabular-nums"
                      data-testid="details-total"
                    >
                      {formatPaise(summary.totalPaise)}
                    </span>
                  </div>
                </div>

                {errors.form ? (
                  <p
                    role="alert"
                    className="mt-3 rounded-2xl border border-[#b23e4e]/20 bg-[#fbe8e8] px-4 py-3 text-sm font-medium text-[#8e2638]"
                    data-testid="form-error"
                  >
                    {errors.form}
                  </p>
                ) : null}

                {!canContinue ? (
                  <p
                    role="alert"
                    className="mt-3 rounded-2xl border border-[#b23e4e]/20 bg-[#fbe8e8] px-4 py-3 text-sm font-medium text-[#8e2638]"
                    data-testid="stock-warning"
                  >
                    Stock changed while you were choosing. Go back to flowers and check your
                    bouquet before you send it.
                  </p>
                ) : null}

                <button
                  type="button"
                  className="btn-primary mt-4 w-full"
                  onClick={() => void sendRequest()}
                  disabled={sending || !canContinue}
                  data-testid="send-request-button"
                >
                  {sending ? "Sending..." : "Send request"}
                </button>
                <p className="mt-2.5 text-center text-xs leading-relaxed text-ink/55">
                  No payment now. The florist will call you to confirm.
                </p>
              </div>
            </section>
          ) : null}

          {step === "sent" && sentRequest ? (
            <section className="sheet fade-up" aria-label="Request sent" data-testid="confirmation">
              <div className="sheet-grip" />
              <div className="px-5 pb-2 pt-2 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-leaf text-white shadow-[0_10px_24px_rgba(31,90,56,0.24)]">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="m5 12.5 4.5 4.5L19 7.5"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h2 className="font-display mx-auto mt-4 max-w-[20rem] text-[1.65rem] font-bold leading-tight tracking-[-0.02em] text-maroon">
                  Sent to {shop.settings.shopName}. They will confirm soon.
                </h2>
                <p className="mx-auto mt-2 max-w-[19rem] text-sm leading-relaxed text-ink/65">
                  Your bouquet and card note are with the florist.
                </p>

                <div className="mt-4 flex items-center gap-4 rounded-[1.35rem] bg-[#f8eee3] p-3 text-left">
                  <div className="h-[7.4rem] w-[6.4rem] flex-none overflow-hidden rounded-[1.1rem] bg-white/40">
                    <BouquetPreview
                      stems={sentStems}
                      wrap={sentWrap}
                      variant="mini"
                      className="h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.08em] text-maroon/55">
                      {sentRequest.wrapName}
                    </p>
                    <p className="font-display mt-1 text-xl font-bold text-maroon">
                      {formatPaise(sentRequest.totalPaise)}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink/65">
                      {sentRequest.stems.reduce((sum, stem) => sum + stem.qty, 0)}{" "}
                      {sentRequest.stems.reduce((sum, stem) => sum + stem.qty, 0) === 1
                        ? "stem"
                        : "stems"}{" "}
                      · Request #{sentRequest.id}
                    </p>
                    {sentRequest.cardMessage ? (
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm font-medium italic leading-snug text-maroon">
                        “{sentRequest.cardMessage}”
                      </p>
                    ) : null}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-soft mt-4 w-full"
                  onClick={startAnother}
                  data-testid="build-another"
                >
                  Build another bouquet
                </button>
              </div>
            </section>
          ) : null}
        </main>
        {toast ? (
          <div className="toast" role="status" data-testid="toast">
            {toast}
          </div>
        ) : null}
      </div>
    </div>
  );
}
