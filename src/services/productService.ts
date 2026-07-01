import api, { ADMIN_V1 } from "@/lib/axios";
import {
  ApiResponse,
  Product,
  CreateProductRequest,
  UpdateProductRequest,
  ProductVariation,
  CreateProductVariationRequest,
  UpdateProductVariationRequest,
  ProductVariationProperty,
} from "@/types/api";
import { PaginationMeta, PaginationLinks } from "@/types/pagination";

const BASE_PATH = `${ADMIN_V1}/products`;

export interface ProductCursorMeta {
  per_page: number;
  next_cursor: string | null;
  prev_cursor: string | null;
}

export interface ProductCursorLinks {
  next: string | null;
  prev: string | null;
}

export interface ProductListResponse {
  products: Product[];
  meta: ProductCursorMeta;
  links: ProductCursorLinks;
  message?: string;
}

export const productService = {
  // Product CRUD
  getAll: async (cursor?: string): Promise<ProductListResponse> => {
    const url = cursor ? `${BASE_PATH}?cursor=${cursor}` : BASE_PATH;
    const response = await api.get(url);
    const data = response.data?.data || response.data;

    return {
      products: data.products || data.data || [],
      meta: data.meta || {
        per_page: 10,
        next_cursor: null,
        prev_cursor: null,
      },
      links: data.links || {
        next: null,
        prev: null,
      },
      message: data.message,
    };
  },

  getById: async (id: number): Promise<Product> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    const data = response.data?.data || response.data;
    return data.product || data.data || data;
  },

  create: async (
    data: CreateProductRequest & { images?: File[] },
  ): Promise<ApiResponse<Product>> => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        key !== "images" &&
        key !== "variations"
      ) {
        if (typeof value === "boolean") {
          formData.append(key, value ? "1" : "0");
        } else {
          formData.append(key, String(value));
        }
      }
    });

    // Handle variations array
    if (
      data.variations &&
      Array.isArray(data.variations) &&
      data.variations.length > 0
    ) {
      data.variations.forEach((variation, index) => {
        Object.entries(variation).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (typeof value === "boolean") {
              formData.append(
                `variations[${index}][${key}]`,
                value ? "1" : "0",
              );
            } else {
              formData.append(`variations[${index}][${key}]`, String(value));
            }
          }
        });
      });
    }

    if (data.images) {
      data.images.forEach((image) => {
        formData.append("images[]", image);
      });
    }

    const response = await api.post(BASE_PATH, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data?.data || response.data;
  },

  exportCsv: async (): Promise<Blob> => {
    const response = await api.get(`${BASE_PATH}/export-csv`, {
      responseType: "blob",
    });
    return response.data;
  },

  update: async (
    id: number,
    data: UpdateProductRequest,
  ): Promise<ApiResponse<Product>> => {
    const formData = new FormData();
    formData.append("_method", "patch");

    Object.entries(data).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        key !== "_method" &&
        key !== "images" &&
        key !== "variations"
      ) {
        if (typeof value === "boolean") {
          formData.append(key, value ? "1" : "0");
        } else {
          formData.append(key, String(value));
        }
      }
    });

    // Handle variations array
    if (
      data.variations &&
      Array.isArray(data.variations) &&
      data.variations.length > 0
    ) {
      data.variations.forEach((variation, index) => {
        Object.entries(variation).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (typeof value === "boolean") {
              formData.append(
                `variations[${index}][${key}]`,
                value ? "1" : "0",
              );
            } else {
              formData.append(`variations[${index}][${key}]`, String(value));
            }
          }
        });
      });
    }

    if (data.images) {
      data.images.forEach((image) => {
        formData.append("images[]", image);
      });
    }

    const response = await api.post(`${BASE_PATH}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },

  // Product Image Operations
  deleteImage: async (
    productId: number,
    imageId: number,
  ): Promise<ApiResponse<null>> => {
    const response = await api.delete(
      `${BASE_PATH}/${productId}/images/${imageId}`,
    );
    return response.data;
  },

  // Product Variations CRUD
  getVariations: async (
    productId: number,
    page: number = 1,
  ): Promise<{
    product_variations: ProductVariation[];
    meta: PaginationMeta;
    links: PaginationLinks;
  }> => {
    const response = await api.get(
      `${BASE_PATH}/${productId}/variations?page=${page}`,
    );
    const data = response.data?.data || response.data;
    return {
      product_variations: data.product_variations || [],
      meta: data.meta || {
        current_page: page,
        from: 0,
        last_page: 1,
        per_page: 10,
        to: 0,
        total: 0,
      },
      links: data.links || {
        first: null,
        last: null,
        prev: null,
        next: null,
      },
    };
  },

  getVariation: async (
    productId: number,
    variationId: number,
  ): Promise<ProductVariation> => {
    const response = await api.get(
      `${BASE_PATH}/${productId}/variations/${variationId}`,
    );
    const data = response.data?.data || response.data;
    return data.variation || data.data || data;
  },

  createVariation: async (
    productId: number,
    data: CreateProductVariationRequest,
  ): Promise<ApiResponse<ProductVariation>> => {
    const response = await api.post(
      `${BASE_PATH}/${productId}/variations`,
      data,
    );
    return response.data?.data || response.data;
  },

  updateVariation: async (
    productId: number,
    variationId: number,
    data: UpdateProductVariationRequest,
  ): Promise<ApiResponse<ProductVariation>> => {
    const response = await api.post(
      `${BASE_PATH}/${productId}/variations/${variationId}`,
      { ...data, _method: "patch" },
    );
    return response.data?.data || response.data;
  },

  deleteVariation: async (
    productId: number,
    variationId: number,
  ): Promise<ApiResponse<null>> => {
    const response = await api.delete(
      `${BASE_PATH}/${productId}/variations/${variationId}`,
    );
    return response.data?.data || response.data;
  },

  // Variation Properties CRUD
  getVariationProperties: async (
    productId: number,
    variationId: number,
  ): Promise<ApiResponse<ProductVariationProperty[]>> => {
    const response = await api.get(
      `${BASE_PATH}/${productId}/variations/${variationId}/properties`,
    );
    return response.data;
  },

  createVariationProperty: async (
    productId: number,
    variationId: number,
    data: Omit<ProductVariationProperty, "id" | "product_variation_id">,
  ): Promise<ApiResponse<ProductVariationProperty>> => {
    const response = await api.post(
      `${BASE_PATH}/${productId}/variations/${variationId}/properties`,
      data,
    );
    return response.data;
  },

  updateVariationProperty: async (
    productId: number,
    variationId: number,
    propertyId: number,
    data: Partial<
      Omit<ProductVariationProperty, "id" | "product_variation_id">
    >,
  ): Promise<ApiResponse<ProductVariationProperty>> => {
    const response = await api.post(
      `${BASE_PATH}/${productId}/variations/${variationId}/properties/${propertyId}`,
      { ...data, _method: "patch" },
    );
    return response.data;
  },

  deleteVariationProperty: async (
    productId: number,
    variationId: number,
    propertyId: number,
  ): Promise<ApiResponse<null>> => {
    const response = await api.delete(
      `${BASE_PATH}/${productId}/variations/${variationId}/properties/${propertyId}`,
    );
    return response.data;
  },
};
