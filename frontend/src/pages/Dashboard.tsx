import React, { useEffect, useState } from 'react';
import { Row, Col, Statistic, Card } from 'antd';
import { GiftOutlined, ShoppingCartOutlined, WalletOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { pointsProductApi } from '../services/pointsProduct';
import { exchangeOrderApi } from '../services/exchangeOrder';
import { pointsAccountApi } from '../services/pointsAccount';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [productCount, setProductCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user?.role === Role.ADMIN) {
          const productRes = await pointsProductApi.getList({ page: 1, pageSize: 1 });
          if (productRes.success) {
            setProductCount(productRes.data?.total || 0);
          }
          const orderRes = await exchangeOrderApi.getList({ page: 1, pageSize: 1 });
          if (orderRes.success) {
            setOrderCount(orderRes.data?.total || 0);
          }
        } else {
          const accountRes = await pointsAccountApi.getMyAccount();
          if (accountRes.success) {
            setBalance(accountRes.data?.balance || 0);
          }
          const orderRes = await exchangeOrderApi.getList({ page: 1, pageSize: 1 });
          if (orderRes.success) {
            setOrderCount(orderRes.data?.total || 0);
          }
        }
      } catch (error) {
        console.error('Fetch dashboard data error:', error);
      }
    };
    fetchData();
  }, [user]);

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>欢迎使用积分商城系统</h2>
      <Row gutter={[16, 16]}>
        {user?.role === Role.ADMIN ? (
          <>
            <Col xs={24} sm={12} md={8}>
              <Card>
                <Statistic
                  title="商品总数"
                  value={productCount}
                  prefix={<GiftOutlined style={{ color: '#1890ff' }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card>
                <Statistic
                  title="订单总数"
                  value={orderCount}
                  prefix={<ShoppingCartOutlined style={{ color: '#52c41a' }} />}
                />
              </Card>
            </Col>
          </>
        ) : (
          <>
            <Col xs={24} sm={12} md={8}>
              <Card>
                <Statistic
                  title="我的积分"
                  value={balance}
                  prefix={<WalletOutlined style={{ color: '#faad14' }} />}
                  suffix="分"
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card>
                <Statistic
                  title="我的订单"
                  value={orderCount}
                  prefix={<ShoppingCartOutlined style={{ color: '#52c41a' }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card>
                <Statistic
                  title="已完成订单"
                  value={0}
                  prefix={<CheckCircleOutlined style={{ color: '#1890ff' }} />}
                />
              </Card>
            </Col>
          </>
        )}
      </Row>
    </div>
  );
};

export default Dashboard;
