import React, { ReactNode } from 'react';
import { Layout, Menu, Avatar, Dropdown, Button, Badge } from 'antd';
import {
  ShoppingCartOutlined,
  GiftOutlined,
  WalletOutlined,
  HistoryOutlined,
  UnorderedListOutlined,
  SettingOutlined,
  LogoutOutlined,
  UserOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';

const { Header, Sider, Content } = Layout;

interface MenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  path: string;
  roles: Role[];
}

const menuItems: MenuItem[] = [
  {
    key: 'dashboard',
    label: '首页',
    icon: <HomeOutlined />,
    path: '/',
    roles: [Role.ADMIN, Role.MEMBER],
  },
  {
    key: 'mall',
    label: '积分商城',
    icon: <ShoppingCartOutlined />,
    path: '/mall',
    roles: [Role.ADMIN, Role.MEMBER],
  },
  {
    key: 'my-account',
    label: '我的积分',
    icon: <WalletOutlined />,
    path: '/my-account',
    roles: [Role.MEMBER],
  },
  {
    key: 'my-flows',
    label: '积分流水',
    icon: <HistoryOutlined />,
    path: '/my-flows',
    roles: [Role.MEMBER],
  },
  {
    key: 'my-orders',
    label: '我的订单',
    icon: <UnorderedListOutlined />,
    path: '/my-orders',
    roles: [Role.ADMIN, Role.MEMBER],
  },
  {
    key: 'admin-products',
    label: '商品管理',
    icon: <GiftOutlined />,
    path: '/admin/products',
    roles: [Role.ADMIN],
  },
  {
    key: 'admin-orders',
    label: '订单管理',
    icon: <SettingOutlined />,
    path: '/admin/orders',
    roles: [Role.ADMIN],
  },
];

const MainLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const filteredMenuItems = menuItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenu = {
    items: [
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: '退出登录',
        onClick: handleLogout,
      },
    ],
  };

  const selectedKey = filteredMenuItems.find((item) =>
    location.pathname.startsWith(item.path)
  )?.key || 'dashboard';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={220}>
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: 18,
          fontWeight: 'bold',
          borderBottom: '1px solid #333'
        }}>
          积分商城
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={filteredMenuItems.map((item) => ({
            key: item.key,
            icon: item.icon,
            label: <Link to={item.path}>{item.label}</Link>,
          }))}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 500 }}>会员积分商城系统</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Badge status={user?.role === Role.ADMIN ? 'processing' : 'success'} text={user?.role === Role.ADMIN ? '管理员' : '会员'} />
            <span>欢迎，{user?.name}</span>
            <Dropdown menu={userMenu} placement="bottomRight">
              <Button type="text" icon={<Avatar size="small" icon={<UserOutlined />} />}>
                {user?.name}
              </Button>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: '24px', background: '#fff', padding: 24, minHeight: 280, borderRadius: 8 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
