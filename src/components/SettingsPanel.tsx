"use client";

import { useRef, useState, type FormEvent } from "react";
import { AssetImage, flowerFallback } from "@/components/AssetImage";
import { FLOWER_ROLE_LABEL } from "@/lib/bouquet";
import type { Flower, FlowerRole, ShopData, Wrap } from "@/lib/types";

type Notify = (message: string) => void;
type ReloadShop = () => Promise<ShopData | null>;

const MAX_PHOTO_BYTES = 1_500_000;

async function readPhoto(file: File): Promise<string> {
  if (!["image/png", "image/webp", "image/jpeg"].includes(file.type)) {
    throw new Error("Use a PNG, WebP, or JPG photo.");
  }
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error("The photo is too large. Use a file below 1.5 MB.");
  }
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that photo."));
    reader.readAsDataURL(file);
  });
}

function rupeesToPaise(value: string): number | null {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100);
}

function paiseToRupees(paise: number): string {
  return String(paise / 100);
}

function parseFlowerDraft(
  name: string,
  price: string,
  stock: string,
): { error: string } | { pricePaise: number; stockNumber: number } {
  const pricePaise = rupeesToPaise(price);
  const stockNumber = Number(stock);
  if (name.trim().length < 2) return { error: "Add a flower name." };
  if (pricePaise === null) return { error: "Add a valid price." };
  if (!Number.isInteger(stockNumber) || stockNumber < 0) {
    return { error: "Stock must be a whole number of 0 or more." };
  }
  return { pricePaise, stockNumber };
}

function PhotoButton({
  onPhoto,
  label,
  notify,
}: {
  onPhoto: (dataUrl: string) => void;
  label: string;
  notify: Notify;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/webp,image/jpeg"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          try {
            onPhoto(await readPhoto(file));
          } catch (error) {
            notify(error instanceof Error ? error.message : "Could not read that photo.");
          }
        }}
      />
      <button
        type="button"
        className="btn-ghost min-h-0 px-2 py-1 text-[0.7rem]"
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </button>
    </>
  );
}

function ShopForm({
  shop,
  reloadShop,
  notify,
}: {
  shop: ShopData;
  reloadShop: ReloadShop;
  notify: Notify;
}) {
  const [shopName, setShopName] = useState(shop.settings.shopName);
  const [fee, setFee] = useState(paiseToRupees(shop.settings.arrangingFeePaise));
  const [minStems, setMinStems] = useState(String(shop.settings.minStems));
  const [maxStems, setMaxStems] = useState(String(shop.settings.maxStems));
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    const feePaise = rupeesToPaise(fee);
    const min = Number(minStems);
    const max = Number(maxStems);
    if (!shopName.trim()) {
      notify("Add a shop name.");
      return;
    }
    if (feePaise === null) {
      notify("Add a valid arranging fee.");
      return;
    }
    if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < 1) {
      notify("Use whole numbers of 1 or more for the stem limits.");
      return;
    }
    if (max > 20) {
      notify("A bouquet can have at most 20 stems.");
      return;
    }
    if (min > max) {
      notify("The minimum stems cannot be more than the maximum stems.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName: shopName.trim(),
          arrangingFeePaise: feePaise,
          minStems: min,
          maxStems: max,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        settings?: ShopData["settings"];
      };
      if (!response.ok) {
        notify(data.error ?? "Could not save the shop settings.");
        return;
      }
      if (data.settings) {
        setShopName(data.settings.shopName);
        setFee(paiseToRupees(data.settings.arrangingFeePaise));
        setMinStems(String(data.settings.minStems));
        setMaxStems(String(data.settings.maxStems));
      }
      await reloadShop();
      notify("Shop settings saved.");
    } catch {
      notify("Could not save the shop settings. Check your connection.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="settings-card" onSubmit={(event) => void save(event)}>
      <h2 className="settings-title">Shop details</h2>
      <p className="mt-1 text-xs leading-relaxed text-ink/55">
        These values show on the customer page and in every new request.
      </p>

      <div className="mt-4">
        <label htmlFor="shop-name" className="field-label">
          Shop name
        </label>
        <input
          id="shop-name"
          className="field field-compact"
          value={shopName}
          onChange={(event) => setShopName(event.target.value)}
          maxLength={60}
        />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2.5">
        <div>
          <label htmlFor="shop-fee" className="field-label">
            Fee (Rs)
          </label>
          <input
            id="shop-fee"
            className="field field-compact"
            type="number"
            inputMode="decimal"
            min="0"
            step="1"
            value={fee}
            onChange={(event) => setFee(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="shop-min" className="field-label">
            Min stems
          </label>
          <input
            id="shop-min"
            className="field field-compact"
            type="number"
            inputMode="numeric"
            min="1"
            max="20"
            value={minStems}
            onChange={(event) => setMinStems(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="shop-max" className="field-label">
            Max stems
          </label>
          <input
            id="shop-max"
            className="field field-compact"
            type="number"
            inputMode="numeric"
            min="1"
            max="20"
            value={maxStems}
            onChange={(event) => setMaxStems(event.target.value)}
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button type="submit" className="btn-primary min-h-11 px-5 text-sm" disabled={saving}>
          {saving ? "Saving..." : "Save shop details"}
        </button>
      </div>
    </form>
  );
}

function WrapsForm({
  wraps,
  reloadShop,
  notify,
}: {
  wraps: Wrap[];
  reloadShop: ReloadShop;
  notify: Notify;
}) {
  const [items, setItems] = useState<Wrap[]>(wraps);
  const [saving, setSaving] = useState(false);

  async function saveAll() {
    setSaving(true);
    try {
      for (const wrap of items) {
        const response = await fetch(`/api/admin/wraps/${wrap.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: wrap.name.trim(), active: wrap.active }),
        });
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        if (!response.ok) {
          notify(data.error ?? `Could not save ${wrap.name}.`);
          const fresh = await reloadShop();
          if (fresh) setItems(fresh.wraps);
          return;
        }
      }
      const fresh = await reloadShop();
      if (fresh) setItems(fresh.wraps);
      notify("Wraps saved.");
    } catch {
      notify("Could not save the wraps. Check your connection.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="settings-card">
      <h2 className="settings-title">Wraps</h2>
      <p className="mt-1 text-xs leading-relaxed text-ink/55">
        Turn a wrap off to hide it from customers. At least one wrap stays on.
      </p>

      <div className="mt-4 space-y-2.5">
        {items.map((wrap, index) => (
          <div
            key={wrap.id}
            className="flex items-center gap-3 rounded-2xl border border-maroon/10 bg-white/60 p-2.5"
          >
            <div
              className="grid h-12 w-12 flex-none place-items-center overflow-hidden rounded-full"
              style={{ background: `linear-gradient(145deg, ${wrap.bgFrom}, ${wrap.bgTo})` }}
            >
              <AssetImage
                src={wrap.frontImage}
                fallback="/fallback/wrap-front.svg"
                alt=""
                className="h-[92%] w-[92%] object-contain"
              />
            </div>
            <input
              aria-label={`${wrap.name} name`}
              className="field field-compact min-w-0 flex-1"
              value={wrap.name}
              maxLength={50}
              onChange={(event) => {
                const name = event.target.value;
                setItems((previous) =>
                  previous.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, name } : item,
                  ),
                );
              }}
            />
            <button
              type="button"
              role="switch"
              aria-checked={wrap.active}
              aria-label={`Offer ${wrap.name} to customers`}
              className="toggle"
              onClick={() => {
                setItems((previous) =>
                  previous.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, active: !item.active } : item,
                  ),
                );
              }}
            >
              <span className="toggle-knob" />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          className="btn-primary min-h-11 px-5 text-sm"
          onClick={() => void saveAll()}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save wraps"}
        </button>
      </div>
    </section>
  );
}

function FlowerEditor({
  flower,
  reloadShop,
  notify,
}: {
  flower: Flower;
  reloadShop: ReloadShop;
  notify: Notify;
}) {
  const [name, setName] = useState(flower.name);
  const [price, setPrice] = useState(paiseToRupees(flower.pricePaise));
  const [stock, setStock] = useState(String(flower.stock));
  const [role, setRole] = useState<FlowerRole>(flower.role);
  const [active, setActive] = useState(flower.active);
  const [imageUrl, setImageUrl] = useState(flower.imageUrl);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function save() {
    const draft = parseFlowerDraft(name, price, stock);
    if ("error" in draft) {
      notify(draft.error);
      return;
    }

    setSaving(true);
    try {
      const stockChanged = draft.stockNumber !== flower.stock;
      const response = await fetch(`/api/admin/flowers/${flower.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          pricePaise: draft.pricePaise,
          role,
          active,
          imageUrl,
          ...(stockChanged
            ? { stock: draft.stockNumber, expectedStock: flower.stock }
            : {}),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        flower?: Flower;
      };
      if (!response.ok) {
        notify(data.error ?? "Could not save the flower.");
        return;
      }
      if (data.flower) {
        setName(data.flower.name);
        setPrice(paiseToRupees(data.flower.pricePaise));
        setStock(String(data.flower.stock));
        setRole(data.flower.role);
        setActive(data.flower.active);
        setImageUrl(data.flower.imageUrl);
      }
      await reloadShop();
      notify(`${name.trim()} saved.`);
    } catch {
      notify("Could not save the flower. Check your connection.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete ${flower.name}? Old requests keep their saved copy.`)) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/flowers/${flower.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        notify(data.error ?? "Could not delete the flower.");
        return;
      }
      await reloadShop();
      notify(`${flower.name} deleted.`);
    } catch {
      notify("Could not delete the flower. Check your connection.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className={`rounded-[1.25rem] border border-maroon/10 bg-white/65 p-3 transition ${
        active ? "" : "opacity-65"
      }`}
      data-testid={`flower-editor-${flower.slug}`}
    >
      <div className="flex items-start gap-3">
        <div className="w-[4.4rem] flex-none">
          <div
            className={`mx-auto grid h-[4.1rem] w-[4.1rem] place-items-center overflow-hidden rounded-full chip-bg-${role}`}
          >
            <AssetImage
              src={imageUrl}
              fallback={flowerFallback(role)}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          <PhotoButton label="Change photo" onPhoto={setImageUrl} notify={notify} />
        </div>

        <div className="min-w-0 flex-1">
          <label className="field-label" htmlFor={`flower-name-${flower.id}`}>
            Name
          </label>
          <input
            id={`flower-name-${flower.id}`}
            className="field field-compact"
            value={name}
            maxLength={50}
            onChange={(event) => setName(event.target.value)}
          />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <label className="field-label" htmlFor={`flower-price-${flower.id}`}>
                Price (Rs)
              </label>
              <input
                id={`flower-price-${flower.id}`}
                className="field field-compact"
                type="number"
                min="0"
                step="1"
                inputMode="decimal"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor={`flower-stock-${flower.id}`}>
                Stock
              </label>
              <input
                id={`flower-stock-${flower.id}`}
                className="field field-compact"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-[1fr_auto] items-end gap-3">
        <div>
          <label className="field-label" htmlFor={`flower-role-${flower.id}`}>
            Place in bouquet
          </label>
          <select
            id={`flower-role-${flower.id}`}
            className="field field-compact"
            value={role}
            onChange={(event) => setRole(event.target.value as FlowerRole)}
          >
            {(Object.keys(FLOWER_ROLE_LABEL) as FlowerRole[]).map((value) => (
              <option key={value} value={value}>
                {FLOWER_ROLE_LABEL[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex min-h-[2.7rem] items-center gap-2">
          <span className="text-xs font-semibold text-maroon/70">Selling</span>
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label={`Sell ${name}`}
            className="toggle"
            onClick={() => setActive((value) => !value)}
          >
            <span className="toggle-knob" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          className="btn-ghost min-h-9 px-2 text-xs text-[#9c2e42]"
          onClick={() => void remove()}
          disabled={deleting || saving}
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
        <button
          type="button"
          className="btn-primary min-h-10 px-5 text-sm"
          onClick={() => void save()}
          disabled={saving || deleting}
        >
          {saving ? "Saving..." : "Save flower"}
        </button>
      </div>
    </div>
  );
}

function NewFlowerForm({ reloadShop, notify }: { reloadShop: ReloadShop; notify: Notify }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("40");
  const [stock, setStock] = useState("12");
  const [role, setRole] = useState<FlowerRole>("focal");
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);

  async function addFlower(event: FormEvent) {
    event.preventDefault();
    const draft = parseFlowerDraft(name, price, stock);
    if ("error" in draft) {
      notify(draft.error);
      return;
    }
    if (!imageUrl) {
      notify("Add a PNG or WebP flower photo first.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/flowers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          pricePaise: draft.pricePaise,
          stock: draft.stockNumber,
          role,
          active: true,
          imageUrl,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        notify(data.error ?? "Could not add the flower.");
        return;
      }
      setName("");
      setPrice("40");
      setStock("12");
      setRole("focal");
      setImageUrl("");
      await reloadShop();
      notify(`${name.trim()} added to the shop.`);
    } catch {
      notify("Could not add the flower. Check your connection.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <details className="mt-4 rounded-[1.25rem] border border-dashed border-maroon/20 bg-white/40 px-3.5 py-3">
      <summary className="cursor-pointer font-display text-sm font-bold text-maroon">
        + Add a flower
      </summary>
      <form className="mt-4" onSubmit={(event) => void addFlower(event)}>
        <div className="flex items-start gap-3">
          <div className="w-[4.4rem] flex-none">
            <div className="grid h-[4.1rem] w-[4.1rem] place-items-center overflow-hidden rounded-full chip-bg-focal">
              {imageUrl ? (
                <AssetImage
                  src={imageUrl}
                  fallback="/fallback/flowers/focal.svg"
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="px-1 text-center text-[0.62rem] font-semibold leading-tight text-maroon/55">
                  Add photo
                </span>
              )}
            </div>
            <PhotoButton label="Pick photo" onPhoto={setImageUrl} notify={notify} />
          </div>
          <div className="min-w-0 flex-1">
            <label htmlFor="new-flower-name" className="field-label">
              Name
            </label>
            <input
              id="new-flower-name"
              className="field field-compact"
              value={name}
              placeholder="e.g. White lily"
              maxLength={50}
              onChange={(event) => setName(event.target.value)}
            />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="new-flower-price" className="field-label">
                  Price (Rs)
                </label>
                <input
                  id="new-flower-price"
                  className="field field-compact"
                  type="number"
                  min="0"
                  step="1"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="new-flower-stock" className="field-label">
                  Stock
                </label>
                <input
                  id="new-flower-stock"
                  className="field field-compact"
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="mt-2.5">
          <label htmlFor="new-flower-role" className="field-label">
            Place in bouquet
          </label>
          <select
            id="new-flower-role"
            className="field field-compact"
            value={role}
            onChange={(event) => setRole(event.target.value as FlowerRole)}
          >
            {(Object.keys(FLOWER_ROLE_LABEL) as FlowerRole[]).map((value) => (
              <option key={value} value={value}>
                {FLOWER_ROLE_LABEL[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[0.68rem] leading-relaxed text-ink/50">
            Transparent PNG or WebP, up to 1.5 MB.
          </p>
          <button
            type="submit"
            className="btn-primary min-h-10 flex-none px-5 text-sm"
            disabled={saving}
          >
            {saving ? "Adding..." : "Add flower"}
          </button>
        </div>
      </form>
    </details>
  );
}

export function SettingsPanel({
  shop,
  reloadShop,
  notify,
}: {
  shop: ShopData;
  reloadShop: ReloadShop;
  notify: Notify;
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-5" data-testid="settings-panel">
      <ShopForm shop={shop} reloadShop={reloadShop} notify={notify} />
      <WrapsForm wraps={shop.wraps} reloadShop={reloadShop} notify={notify} />

      <section className="settings-card">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="settings-title">Flowers</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink/55">
              A flower with zero stock or “Selling” off is hidden from customers at the next update.
            </p>
          </div>
          <span className="rounded-full bg-[#f5e6e2] px-3 py-1 text-[0.68rem] font-bold text-maroon/70">
            {shop.flowers.length} flowers
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {shop.flowers.map((flower) => (
            <FlowerEditor
              key={flower.id}
              flower={flower}
              reloadShop={reloadShop}
              notify={notify}
            />
          ))}
        </div>

        <NewFlowerForm reloadShop={reloadShop} notify={notify} />
      </section>
    </div>
  );
}
