import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Descriptions, Tag, Button, Spin, message } from 'antd';
import { ShoppingCartOutlined, StockOutlined, WalletOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { pointsProductApi } from '../../services/pointsProduct';
import { pointsAccountApi } from '../../services/pointsAccount';
import { PointsProduct, PointsProductStatus } from '../../types';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<PointsProduct | null>(null);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProduct();
      fetchBalance();
    }
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await pointsProductApi.getDetail(parseInt(id!));
      if (res.success) {
        setProduct(res.data || null);
      }
    } catch (error) {
      console.error('Fetch product error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBalance = async () => {
    try {
      const res = await pointsAccountApi.getMyAccount();
      if (res.success) {
        setBalance(res.data?.balance || 0);
      }
    } catch (error) {
      console.error('Fetch balance error:', error);
    }
  };

  const handleExchange = () => {
    if (!product) return;
    if (product.status !== PointsProductStatus.PUBLISHED) {
      message.error('商品未上架，无法兑换');
      return;
    }
    if (product.stock <= 0) {
      message.error('库存不足');
      return;
    }
    if (balance < product.points) {
      message.error('积分不足，无法兑换');
      return;
    }
    navigate(`/mall/${id}/exchange`);
  };

  if (loading || !product) {
    return <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>;
  }

  const canExchange = product.status === PointsProductStatus.PUBLISHED && product.stock > 0 && balance >= product.points;

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        style={{ marginBottom: 16 }}
        onClick={() => navigate('/mall')}
      >
        返回商城
      </Button>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <Card>
            {product.imageUrl ? (
              <img
                alt={product.name}
                src={product.imageUrl}
                style={{ width: '100%', maxHeight: 400, objectFit: 'cover' }}
              />
            ) : (
              <div style={{ height: 400, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShoppingCartOutlined style={{ fontSize: 100, color: '#ccc' }} />
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title={product.name}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="兑换积分">
                <span style={{ color: '#faad14', fontSize: 24, fontWeight: 'bold' }}>
                  {product.points} 积分
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="剩余库存">
                <Tag icon={<StockOutlined />} color={product.stock > 0 ? 'green' : 'red'}>
                  {product.stock} 件
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="每人限兑">
                <Tag color="blue">{product.limitPerUser} 件</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="商品状态">
                {product.status === PointsProductStatus.PUBLISHED ? (
                  <Tag color="green">已上架</Tag>
                ) : product.status === PointsProductStatus.UNPUBLISHED ? (
                  <Tag color="default">已下架</Tag>
                ) : (
                  <Tag color="orange">草稿</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="我的积分">
                <Tag icon={<WalletOutlined />} color="gold">{balance} 分</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="商品描述">
                {product.description || '暂无描述'}
              </Descriptions.Item>
            </Descriptions>
            <div style={{ marginTop: 24 }}>
              <Button
                type="primary"
                size="large"
                block
                disabled={!canExchange}
                onClick={handleExchange}
              >
                {product.stock <= 0 ? '库存不足' : balance < product.points ? '积分不足' : '立即兑换'}
              </Button>
              {balance < product.points && product.stock > 0 && (
                <div style={{ marginTop: 8, color: '#ff4d4f', textAlign: 'center' }}>
                  积分还差 {product.points - balance} 分
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ProductDetail;
