export type FlowerRole = "focal" | "filler" | "greenery";

export type RequestStatus = "pending" | "accepted" | "declined";

export type Flower = {
  id: number;
  name: string;
  slug: string;
  pricePaise: number;
  stock: number;
  imageUrl: string;
  role: FlowerRole;
  active: boolean;
  sortOrder: number;
};

export type Wrap = {
  id: number;
  name: string;
  slug: string;
  frontImage: string;
  backImage: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
  active: boolean;
  sortOrder: number;
};

export type Settings = {
  shopName: string;
  arrangingFeePaise: number;
  minStems: number;
  maxStems: number;
};

export type ShopData = {
  settings: Settings;
  flowers: Flower[];
  wraps: Wrap[];
};

export type RequestStem = {
  flowerId: number;
  name: string;
  slug: string;
  imageUrl: string;
  role: FlowerRole;
  pricePaise: number;
  qty: number;
};

export type PreviewStem = {
  key: string;
  flowerId: number;
  name: string;
  imageUrl: string;
  role: FlowerRole;
  pricePaise: number;
};

export type BouquetRequest = {
  id: number;
  customerName: string;
  phone: string;
  cardMessage: string;
  wrapId: number | null;
  wrapName: string;
  wrapSlug: string;
  stems: RequestStem[];
  subtotalPaise: number;
  feePaise: number;
  totalPaise: number;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
};
