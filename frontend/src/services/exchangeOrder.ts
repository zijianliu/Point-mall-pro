import api from './api';
import { ExchangeOrder, ApiResponse, PaginatedResponse } from '../types';

export interface CreateOrderParams {
  productId: number;
  quantity: number;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
}

export interface ShipOrderParams {
  logisticsCompany: string;
  trackingNo: string;
}

export const exchangeOrderApi = {
  getList: (params?: { page?: number; pageSize?: number; status?: string }) =>
    api.get<any, ApiResponse<PaginatedResponse<ExchangeOrder>>>('/exchange-orders', { params }),
  getDetail: (id: number) =>
    api.get<any, ApiResponse<ExchangeOrder>>(`/exchange-orders/${id}`),
  create: (data: CreateOrderParams) =>
    api.post<any, ApiResponse<ExchangeOrder>>('/exchange-orders', data),
  cancel: (id: number) =>
    api.post<any, ApiResponse<ExchangeOrder>>(`/exchange-orders/${id}/cancel`),
  ship: (id: number, data: ShipOrderParams) =>
    api.post<any, ApiResponse<ExchangeOrder>>(`/exchange-orders/${id}/ship`, data),
  confirm: (id: number) =>
    api.post<any, ApiResponse<ExchangeOrder>>(`/exchange-orders/${id}/confirm`),
};
