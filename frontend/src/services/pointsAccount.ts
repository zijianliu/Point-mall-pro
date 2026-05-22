import api from './api';
import { PointsAccount, PointsFlow, ApiResponse, PaginatedResponse } from '../types';

export const pointsAccountApi = {
  getMyAccount: () =>
    api.get<any, ApiResponse<PointsAccount>>('/points-accounts/me'),
  getAccount: (userId: number) =>
    api.get<any, ApiResponse<PointsAccount>>(`/points-accounts/${userId}`),
  getFlows: (userId: number, params?: { page?: number; pageSize?: number }) =>
    api.get<any, ApiResponse<PaginatedResponse<PointsFlow>>>(`/points-accounts/${userId}/flows`, { params }),
};
