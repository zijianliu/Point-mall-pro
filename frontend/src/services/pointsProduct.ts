import api from './api';
import { PointsProduct, ApiResponse, PaginatedResponse } from '../types';

export interface ProductListParams {
  page?: number;
  pageSize?: number;
  name?: string;
  status?: string;
  stockStatus?: string;
}

export const pointsProductApi = {
  getList: (params?: ProductListParams) =>
    api.get<any, ApiResponse<PaginatedResponse<PointsProduct>>>('/points-products', { params }),
  getMallList: () =>
    api.get<any, ApiResponse<PointsProduct[]>>('/points-products/mall'),
  getDetail: (id: number) =>
    api.get<any, ApiResponse<PointsProduct>>(`/points-products/${id}`),
  create: (data: Partial<PointsProduct>) =>
    api.post<any, ApiResponse<PointsProduct>>('/points-products', data),
  update: (id: number, data: Partial<PointsProduct>) =>
    api.put<any, ApiResponse<PointsProduct>>(`/points-products/${id}`, data),
  publish: (id: number) =>
    api.put<any, ApiResponse<PointsProduct>>(`/points-products/${id}/publish`),
  unpublish: (id: number) =>
    api.put<any, ApiResponse<PointsProduct>>(`/points-products/${id}/unpublish`),
  remove: (id: number) =>
    api.delete<any, ApiResponse>(`/points-products/${id}`),
};
