import api, { ADMIN_V1 } from '@/lib/axios';
import { 
  ApiResponse, 
  Product, 
  CreateProductRequest, 
  UpdateProductRequest,
  ProductVariation,
  CreateProductVariationRequest,
  UpdateProductVariationRequest,
  ProductVariationProperty
} from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/products`;

export const productService = {
  // Product CRUD
  getAll: async (): Promise<ApiResponse<Product[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Product>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  create: async (data: CreateProductRequest): Promise<ApiResponse<Product>> => {
    const response = await api.post(BASE_PATH, data);
    return response.data;
  },

  update: async (id: number, data: UpdateProductRequest): Promise<ApiResponse<Product>> => {
    const formData = new FormData();
    formData.append('_method', 'patch');
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key !== '_method' && key !== 'images') {
        formData.append(key, String(value));
      }
    });

    if (data.images) {
      data.images.forEach((image) => {
        formData.append('images[]', image);
      });
    }

    const response = await api.post(`${BASE_PATH}/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },

  // Product Image Operations
  deleteImage: async (productId: number, imageId: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${productId}/images/${imageId}`);
    return response.data;
  },

  // Product Variations CRUD
  getVariations: async (productId: number): Promise<ApiResponse<ProductVariation[]>> => {
    const response = await api.get(`${BASE_PATH}/${productId}/variations`);
    return response.data;
  },

  getVariation: async (productId: number, variationId: number): Promise<ApiResponse<ProductVariation>> => {
    const response = await api.get(`${BASE_PATH}/${productId}/variations/${variationId}`);
    return response.data;
  },

  createVariation: async (productId: number, data: CreateProductVariationRequest): Promise<ApiResponse<ProductVariation>> => {
    const response = await api.post(`${BASE_PATH}/${productId}/variations`, data);
    return response.data;
  },

  updateVariation: async (productId: number, variationId: number, data: UpdateProductVariationRequest): Promise<ApiResponse<ProductVariation>> => {
    const response = await api.post(`${BASE_PATH}/${productId}/variations/${variationId}`, { ...data, _method: 'patch' });
    return response.data;
  },

  deleteVariation: async (productId: number, variationId: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${productId}/variations/${variationId}`);
    return response.data;
  },

  // Variation Properties CRUD
  getVariationProperties: async (productId: number, variationId: number): Promise<ApiResponse<ProductVariationProperty[]>> => {
    const response = await api.get(`${BASE_PATH}/${productId}/variations/${variationId}/properties`);
    return response.data;
  },

  createVariationProperty: async (
    productId: number, 
    variationId: number, 
    data: Omit<ProductVariationProperty, 'id' | 'product_variation_id'>
  ): Promise<ApiResponse<ProductVariationProperty>> => {
    const response = await api.post(`${BASE_PATH}/${productId}/variations/${variationId}/properties`, data);
    return response.data;
  },

  updateVariationProperty: async (
    productId: number, 
    variationId: number, 
    propertyId: number,
    data: Partial<Omit<ProductVariationProperty, 'id' | 'product_variation_id'>>
  ): Promise<ApiResponse<ProductVariationProperty>> => {
    const response = await api.post(`${BASE_PATH}/${productId}/variations/${variationId}/properties/${propertyId}`, { ...data, _method: 'patch' });
    return response.data;
  },

  deleteVariationProperty: async (productId: number, variationId: number, propertyId: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${productId}/variations/${variationId}/properties/${propertyId}`);
    return response.data;
  },
};
