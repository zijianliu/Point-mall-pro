import React, { useEffect, useState } from 'react';
import { Card, Descriptions, Tag, Spin, Statistic, Row, Col } from 'antd';
import { WalletOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { pointsAccountApi } from '../../services/pointsAccount';
import { PointsAccount } from '../../types';

const PointsAccountPage: React.FC = () => {
  const [account, setAccount] = useState<PointsAccount | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAccount();
  }, []);

  const fetchAccount = async () => {
    setLoading(true);
    try {
      const res = await pointsAccountApi.getMyAccount();
      if (res.success) {
        setAccount(res.data || null);
      }
    } catch (error) {
      console.error('Fetch account error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !account) {
    return <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>我的积分账户</h2>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              title="当前积分"
              value={account.balance}
              prefix={<WalletOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
              suffix="分"
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              title="累计获得"
              value={account.totalEarned}
              prefix={<ArrowUpOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
              suffix="分"
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              title="累计消费"
              value={account.totalConsumed}
              prefix={<ArrowDownOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={{ color: '#ff4d4f' }}
              suffix="分"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default PointsAccountPage;
