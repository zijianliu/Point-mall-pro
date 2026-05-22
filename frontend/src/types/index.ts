export enum Role {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
}

export enum PointsProductStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  UNPUBLISHED = 'UNPUBLISHED',
}

export enum PointsFlowType {
  EARN = 'EARN',
  CONSUME = 'CONSUME',
  REFUND = 'REFUND',
}

export enum OrderStatus {
  PENDING_SHIPMENT = 'PENDING_SHIPMENT',
  SHIPPED = 'SHIPPED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface User {
  id: number;
  username: string;
  name: string;
  role: Role;
  phone?: string;
  email?: string;
  createdAt: string;
}

export interface PointsProduct {
  id: number;
  name: string;
  imageUrl?: string;
  description?: string;
  points: number;
  stock: number;
  limitPerUser: number;
  status: PointsProductStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PointsAccount {
  id: number;
  userId: number;
  balance: number;
  totalEarned: number;
  totalConsumed: number;
  createdAt: string;
  updatedAt: string;
  user?: { id: number; name: string; username: string };
}

export interface PointsFlow {
  id: number;
  flowNo: string;
  userId: number;
  type: PointsFlowType;
  points: number;
  beforePoints: number;
  afterPoints: number;
  orderNo?: string;
  remark?: string;
  createdAt: string;
}

export interface ExchangeOrder {
  id: number;
  orderNo: string;
  userId: number;
  productId: number;
  productNameSnapshot: string;
  pointsSnapshot: number;
  quantity: number;
  totalPoints: number;
  status: OrderStatus;
  receiverName?: string;
  receiverPhone?: string;
  receiverAddress?: string;
  logisticsCompany?: string;
  trackingNo?: string;
  createdAt: string;
  shippedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  product?: { id: number; name: string; imageUrl?: string };
  user?: { id: number; name: string; username: string };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: any[];
}

export interface PaginatedResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
