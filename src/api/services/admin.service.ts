import { prepareProductImage } from "../helpers/productImage";
import { Advertisement } from "@/types/Advertisement.types";
import {
  GiftCertificate,
  GiftCertificateBody,
} from "@/types/GiftCertificate.types";
import {
  AdminOrdersParams,
  AdminOrdersResponse,
  OrderStatus,
} from "@/types/Order.types";
import { ProductFull, ProductStatus } from "@/types/Product.types";
import { StoneCategory, StoneCategoryBody } from "@/types/StoneCategory.types";
import { UserRole } from "@/types/user.types";
import { axiosClassic } from "../helpers/api.interceptor";

export interface ProductRequestBody {
  id: number | null;
  title: string;
  description: string;
  fullDescription: string;
  isComplect: boolean;
  isNaturalStone: boolean;
  quantityInStock: number;
   article: string;
  complectItems: number[];
  sale: number;
  currency: string;
  useFillImage: boolean;
  originalPrice: number;
  inShops: string[];
  characteristics: { name: string; value: string }[];
  isSouvenir: boolean;
  categoryId: number;
  isAdvertisement: boolean;
   stoneCategoryIds: number[]
  advertisementType: string;
  imagesMeta: { id: string | null; displayOrder: number; delete: boolean }[];
  displayOrder: number;
}

export interface AdminSettings {
  id: number
  phoneNumber: string
  email: string
}

export interface AdminSettingsBody {
  phoneNumber: string
  email: string
}

export interface AdvertisementBody {
  id: number;
  title: string;
  description: string;
  specialLabel: string;
  edgeColor: string;
  isActive: boolean;
  url: string;
  buttonUrl: string;
  displayOrder: number;
}

/**
 * Rebuilds the full update payload for an advertisement banner from its
 * already-saved data. Used for background updates — e.g. reordering — where
 * only one field changes and every other field must be resent unchanged.
 */
export function buildAdvertisementBody(
  ad: Advertisement,
  overrides: Partial<AdvertisementBody> = {},
): AdvertisementBody {
  return {
    id: ad.id,
    title: ad.title,
    description: ad.description,
    specialLabel: ad.specialLabel,
    edgeColor: ad.edgeColor,
    isActive: ad.isActive ?? true,
    url: ad.url ?? "",
    buttonUrl: ad.buttonUrl ?? "",
    displayOrder: ad.displayOrder ?? 0,
    ...overrides,
  };
}

export interface InstallmentCard {
  id: number;
  image: string;
  address: string;
  period: string;
}

export interface InstallmentCardBody {
  id: number;
  address: string;
  period: string;
}

export interface AdminUser {
  id: number;
  role: UserRole;
  phoneNumber: string;
  originalPhoneNumber: string;
  phoneNumberVerified: boolean;
  email: string;
  emailVerified: boolean;
  contactInfo: string;
}

export interface AdminUsersResponse {
  content: AdminUser[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface AdminUsersParams {
  search?: string;
  role?: string;
  phoneNumberVerified?: boolean;
  emailVerified?: boolean;
  sort?: string;
  direction?: string;
  page?: number;
  size?: number;
}

export interface UpdateAdminUserBody {
  role?: UserRole;
  phoneNumber?: string;
  phoneNumberVerified?: boolean;
  email?: string;
  emailVerified?: boolean;
  contactInfo?: string;
}

const adminService = {
  async getUsers(params: AdminUsersParams = {}) {
    const res = await axiosClassic.get<AdminUsersResponse>("/admin/users", {
      params,
    });
    return res.data;
  },

  async updateUser(id: number, body: UpdateAdminUserBody) {
    const res = await axiosClassic.put<AdminUser>(`/admin/users/${id}`, body);
    return res.data;
  },

  async deleteUser(id: number) {
    await axiosClassic.delete(`/admin/users/${id}`);
  },
  async getInstallmentCards() {
    const res = await axiosClassic.get<InstallmentCard[]>(
      "/installment-cards",
    );
    return res.data;
  },
async getAdminSettings() {
  const res = await axiosClassic.get<AdminSettings>('/admin/admin-settings')
  return res.data
},

async updateAdminSettings(body: AdminSettingsBody) {
  const res = await axiosClassic.put<AdminSettings>('/admin/admin-settings', body)
  return res.data
},
  async upsertInstallmentCard(card: InstallmentCardBody, image?: File | null) {
    const payload = { ...card, id: card.id === 0 ? null : card.id };
    const fd = new FormData();
    fd.append(
      "data",
      new Blob([JSON.stringify(payload)], { type: "application/json" }),
    );
    if (image) fd.append("image", image);
    const res = await fetch(`/api/proxy/admin/installment-cards`, {
      method: "PUT",
      body: fd,
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<InstallmentCard>;
  },

  async deleteInstallmentCard(id: number) {
    await axiosClassic.delete(`/admin/installment-cards/${id}`);
  },
  async upsertAdvertisement(
    advertisement: AdvertisementBody,
    image?: File | null,
  ) {
    const formData = new FormData();
    formData.append(
      "advertisement",
      new Blob([JSON.stringify(advertisement)], { type: "application/json" }),
    );
    if (image) {
      formData.append("image", image);
    }
    const payload = {
      ...advertisement,
      id: advertisement.id === 0 ? null : advertisement.id,
    };
    formData.set(
      "advertisement",
      new Blob([JSON.stringify(payload)], { type: "application/json" }),
    );
    console.log(
      `[upsertAdvertisement] PUT /admin/advertisements id=${payload.id} displayOrder=${payload.displayOrder}`,
    );
    console.log("[upsertAdvertisement] payload:", payload);
    const res = await fetch(`/api/proxy/admin/advertisements`, {
      method: "PUT",
      body: formData,
      credentials: "include",
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error(
        `[upsertAdvertisement] PUT /admin/advertisements id=${payload.id} failed:`,
        res.status,
        errText,
      );
      throw new Error(errText);
    }
    const data = (await res.json()) as Advertisement;
    console.log(
      `[upsertAdvertisement] response id=${data.id} displayOrder=${data.displayOrder}`,
    );
    console.log("[upsertAdvertisement] response:", data);
    return data;
  },

  async deleteAdvertisement(id: number) {
    await axiosClassic.delete(`/admin/advertisements/${id}`);
  },

  async deleteProduct(id: number) {
    await axiosClassic.delete(`/admin/products/${id}`);
  },

  async hardDeleteProduct(id: number) {
    const res = await axiosClassic.delete<{ message?: string }>(`/admin/products/${id}/hard`);
    return res.data;
  },

  async changeProductStatus(id: number, status: ProductStatus) {
    await axiosClassic.patch(`/admin/products/${id}/status`, { status }, { params: { status } });
  },

  async importProductsExcel(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`/api/proxy/admin/products/import/excel`, {
      method: "POST",
      body: formData,
      credentials: "include",
    });
    if (!res.ok) {
      let message = await res.text();
      try {
        const data = JSON.parse(message);
        if (data && typeof data.message === "string") {
          message = data.message;
        }
      } catch {
        // response is not JSON — keep the raw text
      }
      throw new Error(message);
    }
    return res.json() as Promise<{ message?: string }>;
  },

  async upsertProduct(product: ProductRequestBody, images: File[]) {
    const payload = { ...product, id: product.id === 0 ? null : product.id };
    console.log("[upsertProduct] PUT /products payload:", payload);
    const formData = new FormData();
    formData.append(
      "product",
      new Blob([JSON.stringify(payload)], { type: "application/json" }),
    );
    for (const image of images) {
      formData.append("images", await prepareProductImage(image));
    }
    const res = await fetch(`/api/proxy/products`, {
      method: "PUT",
      body: formData,
      credentials: "include",
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error("[upsertProduct] PUT /products failed:", res.status, errText);
      throw new Error(errText);
    }
    const data = (await res.json()) as ProductFull;
    console.log("[upsertProduct] PUT /products response:", data);
    return data;
  },

  async getAdminOrders(params: AdminOrdersParams = {}) {
    const res = await axiosClassic.get<AdminOrdersResponse>("/admin/orders", {
      params,
    });
    return res.data;
  },

  async changeOrderStatus(id: number, status: OrderStatus) {
    await axiosClassic.patch(`/admin/orders/${id}/status`, { status });
  },

  // ─── Site Reviews ─────────────────────────────────────────────────────────

  async getAdminSiteReviews(params: AdminSiteReviewsParams = {}) {
    const res = await axiosClassic.get<AdminSiteReviewsResponse>(
      "/admin/site-reviews",
      { params },
    );
    return res.data;
  },

  async deleteAdminSiteReview(id: number) {
    await axiosClassic.delete(`/admin/site-reviews/${id}`);
  },

  async changeSiteReviewStatus(id: number, status: string) {
    await axiosClassic.patch(`/admin/site-reviews/${id}/status`, { status });
  },

  // ─── Stone Categories ──────────────────────────────────────────────────────

  async upsertStoneCategory(category: StoneCategoryBody, images: File[]) {
    const payload = { ...category, id: category.id === 0 ? null : category.id };
    const fd = new FormData();
    fd.append(
      "category",
      new Blob([JSON.stringify(payload)], { type: "application/json" }),
    );
    images.forEach((img) => fd.append("images", img));
    const res = await fetch(`/api/proxy/admin/stone-categories`, {
      method: "PUT",
      body: fd,
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<StoneCategory>;
  },

  async deleteStoneCategory(id: number) {
    await axiosClassic.delete(`/admin/stone-categories/${id}`);
  },

  // ─── Gift Certificates ────────────────────────────────────────────────────

  async upsertGiftCertificate(
    certificate: GiftCertificateBody,
    image?: File | null,
  ) {
    const payload = {
      ...certificate,
      id: certificate.id === 0 ? null : certificate.id,
    };
    const fd = new FormData();
    fd.append(
      "certificate",
      new Blob([JSON.stringify(payload)], { type: "application/json" }),
    );
    if (image) fd.append("image", image);
    const res = await fetch(`/api/proxy/admin/gift-certificates`, {
      method: "PUT",
      body: fd,
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json() as Promise<GiftCertificate>;
  },

  async deleteGiftCertificate(id: number) {
    await axiosClassic.delete(`/admin/gift-certificates/${id}`);
  },

  async updateAdminSiteReview(
    id: number,
    data: { text: string; stars: number; deleteImageUrls?: string[] },
    images?: File[],
  ) {
    const fd = new FormData();
    fd.append(
      "data",
      new Blob([JSON.stringify(data)], { type: "application/json" }),
    );
    images?.forEach((img) => fd.append("images", img));
    const res = await fetch(`/api/proxy/admin/site-reviews/${id}`, {
      method: "PUT",
      body: fd,
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
};

export default adminService;

// ─── Review types ─────────────────────────────────────────────────────────────

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AdminSiteReview {
  id: number;
  author: string;
  status: ReviewStatus;
  text: string;
  images: string[];
  stars: number;
  createdAt: string;
}

export interface AdminSiteReviewsParams {
  status?: string;
  search?: string;
  page?: number;
  size?: number;
}

export interface AdminSiteReviewsResponse {
  content: AdminSiteReview[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}
