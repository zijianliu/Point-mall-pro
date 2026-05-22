import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ConfigProvider, Spin } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MallList from './pages/mall/MallList';
import ProductDetail from './pages/mall/ProductDetail';
import ExchangeForm from './pages/mall/ExchangeForm';
import PointsAccount from './pages/account/PointsAccount';
import PointsFlowList from './pages/account/PointsFlowList';
import OrderList from './pages/orders/OrderList';
import OrderDetail from './pages/orders/OrderDetail';
import AdminProductList from './pages/admin/AdminProductList';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminOrderList from './pages/admin/AdminOrderList';
import { Role } from './types';

interface ProtectedRouteProps {
  roles?: Role[];
  children?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ roles = [], children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children || <Outlet />}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        
        <Route path="mall" element={<MallList />} />
        <Route path="mall/:id" element={<ProductDetail />} />
        <Route path="mall/:id/exchange" element={<ExchangeForm />} />
        
        <Route path="my-account" element={
          <ProtectedRoute roles={[Role.MEMBER]}>
            <PointsAccount />
          </ProtectedRoute>
        } />
        <Route path="my-flows" element={
          <ProtectedRoute roles={[Role.MEMBER]}>
            <PointsFlowList />
          </ProtectedRoute>
        } />
        
        <Route path="my-orders" element={<OrderList />} />
        <Route path="my-orders/:id" element={<OrderDetail />} />
        
        <Route path="admin/products" element={
          <ProtectedRoute roles={[Role.ADMIN]}>
            <AdminProductList />
          </ProtectedRoute>
        } />
        <Route path="admin/products/new" element={
          <ProtectedRoute roles={[Role.ADMIN]}>
            <AdminProductForm mode="create" />
          </ProtectedRoute>
        } />
        <Route path="admin/products/:id/edit" element={
          <ProtectedRoute roles={[Role.ADMIN]}>
            <AdminProductForm mode="edit" />
          </ProtectedRoute>
        } />
        
        <Route path="admin/orders" element={
          <ProtectedRoute roles={[Role.ADMIN]}>
            <AdminOrderList />
          </ProtectedRoute>
        } />
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <ConfigProvider locale={zhCN}>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ConfigProvider>
  );
};

export default App;
