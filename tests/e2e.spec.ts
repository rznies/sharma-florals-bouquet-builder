import { expect, test, type Page } from "@playwright/test";
import { formatPaise } from "../src/lib/format";
import type { BouquetRequest, Flower, ShopData } from "../src/lib/types";

test.describe.configure({ mode: "serial" });

async function getShop(page: Page): Promise<ShopData> {
  const response = await page.request.get("/api/shop");
  expect(response.ok()).toBeTruthy();
  return (await response.json()) as ShopData;
}

function findFlower(shop: ShopData, slug: string): Flower {
  const flower = shop.flowers.find((item) => item.slug === slug);
  expect(flower, `flower ${slug} should exist in the shop`).toBeTruthy();
  return flower as Flower;
}

async function getRequests(page: Page): Promise<BouquetRequest[]> {
  const response = await page.request.get("/api/admin/requests");
  expect(response.ok()).toBeTruthy();
  const data = (await response.json()) as { requests: BouquetRequest[] };
  return data.requests;
}

test("customer builds a bouquet, sends it, and the florist accepts it", async ({ page }) => {
  const shop = await getShop(page);
  const peony = findFlower(shop, "coral-peony");
  const rose = findFlower(shop, "pink-rose");
  const fee = shop.settings.arrangingFeePaise;
  const expectedTotal = peony.pricePaise * 2 + rose.pricePaise + fee;
  const guestName = `E2E Accept ${Date.now()}`;

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByTestId("stem-pill")).toContainText("0 stems");
  await expect(page.getByTestId("pill-mode")).toHaveText("Empty preview");
  await expect(page.getByTestId("pill-price")).toHaveText("Rs 0");
  await expect(page.getByTestId("continue-button")).toBeDisabled();

  await page.getByTestId("flower-chip-coral-peony").click();
  await page.getByTestId("flower-chip-coral-peony").click();
  await page.getByTestId("flower-chip-pink-rose").click();

  await expect(page.getByTestId("pill-stems")).toHaveText("3 stems");
  await expect(page.getByTestId("pill-mode")).toHaveText("Classic preview");
  await expect(page.getByTestId("pill-price")).toHaveText(formatPaise(expectedTotal));
  await expect(page.getByTestId("selected-caption")).toContainText("Pink rose");
  await expect(page.getByTestId("fee-caption")).toHaveText(
    `Arranging and wrap ${formatPaise(fee)}`,
  );

  await page.getByTestId("undo-button").click();
  await expect(page.getByTestId("pill-stems")).toHaveText("2 stems");
  await expect(page.getByTestId("pill-mode")).toHaveText("Petite preview");
  await page.getByTestId("flower-chip-pink-rose").click();
  await expect(page.getByTestId("pill-stems")).toHaveText("3 stems");

  await page.getByTestId("continue-button").click();
  await page.getByTestId("wrap-option-kraft").click();
  await page.getByTestId("card-message").fill("Happy birthday, Mum!");
  await page.getByTestId("customer-name").fill(guestName);
  await page.getByTestId("customer-phone").fill("98765 43210");
  await expect(page.getByTestId("details-total")).toHaveText(formatPaise(expectedTotal));
  await page.getByTestId("send-request-button").click();

  await expect(page.getByTestId("confirmation")).toContainText(
    `Sent to ${shop.settings.shopName}. They will confirm soon.`,
  );

  const requests = await getRequests(page);
  const created = requests.find((item) => item.customerName === guestName);
  expect(created).toBeTruthy();
  expect(created?.status).toBe("pending");
  expect(created?.wrapName).toBe("Kraft wrap");
  expect(created?.totalPaise).toBe(expectedTotal);

  const reservedShop = await getShop(page);
  expect(findFlower(reservedShop, "coral-peony").stock).toBe(peony.stock - 2);
  expect(findFlower(reservedShop, "pink-rose").stock).toBe(rose.stock - 1);

  const admin = await page.context().newPage();
  await admin.setViewportSize({ width: 390, height: 844 });
  await admin.goto("/florist");
  const card = admin.getByTestId(`request-card-${created!.id}`);
  await expect(card).toBeVisible();
  await expect(card).toContainText("2 × Coral peony");
  await expect(card).toContainText("1 × Pink rose");
  await expect(card).toContainText("Kraft wrap");
  await expect(card).toContainText("Happy birthday, Mum!");

  await card.getByTestId(`accept-request-${created!.id}`).click();
  await expect(card.getByTestId(`accepted-request-${created!.id}`)).toContainText("Accepted");

  const finalRequests = await getRequests(page);
  expect(finalRequests.find((item) => item.id === created!.id)?.status).toBe("accepted");

  const finalShop = await getShop(page);
  expect(findFlower(finalShop, "coral-peony").stock).toBe(peony.stock - 2);
  expect(findFlower(finalShop, "pink-rose").stock).toBe(rose.stock - 1);
});

test("a declined request returns stock to the shop", async ({ page }) => {
  const shop = await getShop(page);
  const gerbera = findFlower(shop, "orange-gerbera");
  const wrap = shop.wraps[0];
  const guestName = `E2E Decline ${Date.now()}`;

  const createResponse = await page.request.post("/api/requests", {
    data: {
      customerName: guestName,
      phone: "9876543210",
      cardMessage: "Hope you feel better soon.",
      wrapId: wrap.id,
      stems: [{ flowerId: gerbera.id, qty: 1 }],
    },
  });
  expect(createResponse.status()).toBe(201);
  const created = ((await createResponse.json()) as { request: BouquetRequest }).request;

  const reservedShop = await getShop(page);
  expect(findFlower(reservedShop, "orange-gerbera").stock).toBe(gerbera.stock - 1);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/florist");
  const card = page.getByTestId(`request-card-${created.id}`);
  await expect(card).toBeVisible();
  await card.getByTestId(`decline-request-${created.id}`).click();
  await expect(card.getByTestId(`declined-request-${created.id}`)).toHaveText("Declined");

  const finalShop = await getShop(page);
  expect(findFlower(finalShop, "orange-gerbera").stock).toBe(gerbera.stock);

  const finalRequests = await getRequests(page);
  expect(finalRequests.find((item) => item.id === created.id)?.status).toBe("declined");

  // A final request cannot change again.
  const retry = await page.request.patch(`/api/admin/requests/${created.id}`, {
    data: { status: "accepted" },
  });
  expect(retry.status()).toBe(409);
});

test("the florist can set stock to zero and the flower leaves the customer page", async ({
  page,
}) => {
  const shop = await getShop(page);
  const flower = findFlower(shop, "white-chrysanthemum");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/florist");
  await page.getByTestId("tab-settings").click();
  const editor = page.getByTestId(`flower-editor-${flower.slug}`);
  await expect(editor).toBeVisible();

  await editor.getByLabel("Stock").fill("0");
  await editor.getByRole("button", { name: "Save flower" }).click();
  await expect(page.getByTestId("florist-toast")).toContainText("saved");
  await expect(editor).toContainText("Selling");

  await page.goto("/");
  await expect(page.getByTestId("flower-chip-coral-peony")).toBeVisible();
  await expect(page.getByTestId(`flower-chip-${flower.slug}`)).toHaveCount(0);

  // Restore the original stock through the same settings form.
  await page.goto("/florist");
  await page.getByTestId("tab-settings").click();
  const restoreEditor = page.getByTestId(`flower-editor-${flower.slug}`);
  await restoreEditor.getByLabel("Stock").fill(String(flower.stock));
  await restoreEditor.getByRole("button", { name: "Save flower" }).click();
  await expect(page.getByTestId("florist-toast")).toContainText("saved");

  const restoredShop = await getShop(page);
  expect(findFlower(restoredShop, flower.slug).stock).toBe(flower.stock);
});

test("a stock change reaches an open customer page through polling", async ({ page }) => {
  const shop = await getShop(page);
  const flower = findFlower(shop, "sunflower");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const chip = page.getByTestId(`flower-chip-${flower.slug}`);
  await expect(chip).toBeVisible();

  const hide = await page.request.patch(`/api/admin/flowers/${flower.id}`, {
    data: { stock: 0, expectedStock: flower.stock },
  });
  expect(hide.ok()).toBeTruthy();

  await expect(chip).toHaveCount(0, { timeout: 12_000 });

  const restore = await page.request.patch(`/api/admin/flowers/${flower.id}`, {
    data: { stock: flower.stock, expectedStock: 0 },
  });
  expect(restore.ok()).toBeTruthy();

  await expect(chip).toBeVisible({ timeout: 12_000 });
  const finalShop = await getShop(page);
  expect(findFlower(finalShop, flower.slug).stock).toBe(flower.stock);
});

test("confirmation keeps the sent bouquet when the request takes the last stem", async ({
  page,
}) => {
  const shop = await getShop(page);
  const flower = findFlower(shop, "orange-gerbera");
  const guestName = `E2E Last ${Date.now()}`;
  const expectedTotal = flower.pricePaise + shop.settings.arrangingFeePaise;

  const limit = await page.request.patch(`/api/admin/flowers/${flower.id}`, {
    data: { stock: 1, expectedStock: flower.stock },
  });
  expect(limit.ok()).toBeTruthy();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByTestId("flower-chip-orange-gerbera").click();
  await expect(page.getByTestId("pill-stems")).toHaveText("1 stem");
  await page.getByTestId("continue-button").click();
  await page.getByTestId("customer-name").fill(guestName);
  await page.getByTestId("customer-phone").fill("9876543210");
  await page.getByTestId("send-request-button").click();
  await expect(page.getByTestId("confirmation")).toContainText(
    `Sent to ${shop.settings.shopName}. They will confirm soon.`,
  );

  // Let the post-send refresh and at least one poll finish. The sent snapshot must stay.
  await page.waitForTimeout(6500);
  await expect(page.getByTestId("pill-stems")).toHaveText("1 stem");
  await expect(page.getByTestId("pill-price")).toHaveText(formatPaise(expectedTotal));
  await expect(page.getByTestId("confirmation")).toBeVisible();
  await expect(page.getByTestId("toast")).toHaveCount(0);
});
