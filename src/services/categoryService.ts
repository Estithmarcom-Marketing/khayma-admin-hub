import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse } from '@/types/api';
import { Category, CreateCategoryRequest, UpdateCategoryRequest, CategoryPaginatedResponse } from '@/types/category';

const BASE_PATH = `${ADMIN_V1}/categories`;

export const categoryService = {
  getAll: async (page: number = 1): Promise<CategoryPaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    console.log('Raw API response for getAll:', response);

    const data = response.data?.data || response.data;

    return {
      categories: data.data || data.categories || [],
      meta: data.meta || {
        current_page: 1,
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
      message: data.message,
    };
  },

  getById: async (id: number): Promise<Category> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    console.log('Raw API response for getById:', response);
    console.log('response.data:', response.data);

    // Handle different response structures
    const data = response.data?.data || response.data;
    console.log('Extracted data:', data);

    // The category is nested under "category" property
    const category = data.category || data.data || data;
    console.log('Final category:', category);

    return category;
  },

  create: async (data: CreateCategoryRequest): Promise<ApiResponse<Category>> => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });
    const response = await api.post(BASE_PATH, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    console.log('Raw API response for create:', response);
    return response.data?.data || response.data;
  },

  update: async (id: number, data: UpdateCategoryRequest): Promise<ApiResponse<Category>> => {
    const formData = new FormData();
    formData.append('_method', 'patch');
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key !== '_method') {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });
    const response = await api.post(`${BASE_PATH}/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    console.log('Raw API response for update:', response);
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },

  exportCsv: async (): Promise<Blob> => {
    const response = await api.get(`${BASE_PATH}/export-csv`, {
      responseType: 'blob',
    });
    return response.data;
  },

  exportExcel: async (): Promise<Blob> => {
    const response = await api.get(`${BASE_PATH}/export-excel`, {
      responseType: 'blob',
    });
    return response.data;
  },

  import: async (file: File): Promise<ApiResponse<any>> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`${BASE_PATH}/import`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data?.data || response.data;
  },

  getSubCategories: async (categoryId: number): Promise<Category[]> => {
    const response = await api.get(`${BASE_PATH}/${categoryId}/sub-categories`);
    console.log('Raw API response for getSubCategories:', response);
    console.log('response.data:', response.data);

    const data = response.data?.data || response.data;
    console.log('Extracted data:', data);

    // Handle different response structures
    let subCategories = data.sub_categories || data.subCategories || data.data || data;

    // Ensure it's always an array
    if (!Array.isArray(subCategories)) {
      console.warn('SubCategories is not an array:', subCategories);
      subCategories = [];
    }

    console.log('Final subCategories:', subCategories);
    return subCategories;
  },

  createSubCategory: async (categoryId: number, data: CreateCategoryRequest): Promise<ApiResponse<Category>> => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });
    const response = await api.post(`${BASE_PATH}/${categoryId}/sub-categories`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data?.data || response.data;
  },

  updateSubCategory: async (categoryId: number, subCategoryId: number, data: UpdateCategoryRequest): Promise<ApiResponse<Category>> => {
    const formData = new FormData();
    formData.append('_method', 'patch');
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key !== '_method') {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });
    const response = await api.post(`${BASE_PATH}/${categoryId}/sub-categories/${subCategoryId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data?.data || response.data;
  },

  deleteSubCategory: async (categoryId: number, subCategoryId: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${categoryId}/sub-categories/${subCategoryId}`);
    return response.data?.data || response.data;
  },

  getCategoriesNoPagination: async (): Promise<Category[]> => {
    const response = await api.get(`${BASE_PATH}/categories-no-pagination`);
    const data = response.data?.data || response.data;
    return data.categories || data || [];
  },

  getSubCategoriesNoPagination: async (categoryId: number): Promise<Category[]> => {
    const response = await api.get(`${BASE_PATH}/${categoryId}/subcategories-no-pagination`);
    const data = response.data?.data || response.data;
    let subCategories = data.sub_categories || data.subCategories || data || [];
    if (!Array.isArray(subCategories)) {
      subCategories = [];
    }
    return subCategories;
  },
};
