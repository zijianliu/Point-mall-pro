import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Tag, Button, Empty, Spin, message } from 'antd';
import { ShoppingCartOutlined, StockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { pointsProductApi } from '../../services/pointsProduct';
import { PointsProduct, PointsProductStatus } from '../../types';

const MallList: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<PointsProduct[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await pointsProductApi.getMallList();
      if (res.success) {
        setProducts(res.data || []);
      }
    } catch (error) {
      console.error('Fetch products error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (id: number) => {
    navigate(`/mall/${id}`);
  };

  const handleExchange = (id: number) => {
    navigate(`/mall/${id}/exchange`);
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>积分商城</h2>
      {products.length === 0 ? (
        <Empty description="暂无商品" />
      ) : (
        <Row gutter={[16, 16]}>
          {products.map((product) => (
            <Col xs={24} sm={12} md={8} lg={6} key={product.id}>
              <Card
                hoverable
                cover={
                  product.imageUrl ? (
                    <img
                      alt={product.name}
                      src={product.imageUrl}
                      style={{ height: 200, objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ height: 200, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ShoppingCartOutlined style={{ fontSize: 48, color: '#ccc' }} />
                    </div>
                  )
                }
                actions={[
                  <Button type="link" onClick={() => handleViewDetail(product.id)}>
                    详情
                  </Button>,
                  <Button type="primary" onClick={() => handleExchange(product.id)}>
                    兑换
                  </Button>,
                ]}
              >
                <Card.Meta
                  title={product.name}
                  description={
                    <div>
                      <div style={{ color: '#faad14', fontSize: 18, fontWeight: 'bold' }}>
                        {product.points} 积分
                      </div>
                      <div style={{ marginTop: 8 }}>
                        <Tag icon={<StockOutlined />} color={product.stock > 0 ? 'green' : 'red'}>
                          库存: {product.stock}
                        </Tag>
                        <Tag color="blue">限兑: {product.limitPerUser}件</Tag>
                      </div>
                    </div>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default MallList;
