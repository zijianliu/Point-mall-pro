import React, { useEffect, useState } from 'react';
import { Form, Input, InputNumber, Button, Card, Descriptions, Tag, Spin, message, Row, Col } from 'antd';
import { ArrowLeftOutlined, WalletOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { pointsProductApi } from '../../services/pointsProduct';
import { pointsAccountApi } from '../../services/pointsAccount';
import { exchangeOrderApi } from '../../services/exchangeOrder';
import { PointsProduct, PointsProductStatus } from '../../types';

const ExchangeForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [product, setProduct] = useState<PointsProduct | null>(null);
  const [balance, setBalance] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const totalPoints = product ? product.points * quantity : 0;
  const canExchange = product && product.status === PointsProductStatus.PUBLISHED && product.stock >= quantity && balance >= totalPoints;

  const handleQuantityChange = (value: number | null) => {
    setQuantity(value || 1);
  };

  const onFinish = async (values: any) => {
    if (!product) return;
    setSubmitting(true);
    try {
      const res = await exchangeOrderApi.create({
        productId: product.id,
        quantity,
        receiverName: values.receiverName,
        receiverPhone: values.receiverPhone,
        receiverAddress: values.receiverAddress,
      });
      if (res.success) {
        message.success('兑换成功');
        navigate('/my-orders');
      }
    } catch (error) {
      console.error('Create order error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !product) {
    return <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>;
  }

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        style={{ marginBottom: 16 }}
        onClick={() => navigate(`/mall/${id}`)}
      >
        返回商品详情
      </Button>
      <Row gutter={[24, 24]} style={{ display: 'flex' }}>
        <Col xs={24} md={12}>
          <Card title="商品信息">
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="商品名称">{product.name}</Descriptions.Item>
              <Descriptions.Item label="兑换积分">
                <span style={{ color: '#faad14', fontWeight: 'bold' }}>{product.points} 积分/件</span>
              </Descriptions.Item>
              <Descriptions.Item label="剩余库存">{product.stock} 件</Descriptions.Item>
              <Descriptions.Item label="每人限兑">{product.limitPerUser} 件</Descriptions.Item>
              <Descriptions.Item label="我的积分">
                <Tag icon={<WalletOutlined />} color="gold">{balance} 分</Tag>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="填写兑换信息">
            <Form
              form={form}
              onFinish={onFinish}
              layout="vertical"
              size="large"
            >
              <Form.Item
                name="quantity"
                label="兑换数量"
                initialValue={1}
                rules={[{ required: true, message: '请输入兑换数量' }]}
              >
                <InputNumber
                  min={1}
                  max={Math.min(product.stock, product.limitPerUser)}
                  style={{ width: '100%' }}
                  onChange={handleQuantityChange}
                />
              </Form.Item>

              <Form.Item label="消耗积分">
                <span style={{ color: '#faad14', fontSize: 20, fontWeight: 'bold' }}>
                  {totalPoints} 积分
                </span>
              </Form.Item>

              <Form.Item
                name="receiverName"
                label="收货人"
                rules={[{ required: true, message: '请输入收货人' }]}
              >
                <Input placeholder="请输入收货人姓名" />
              </Form.Item>

              <Form.Item
                name="receiverPhone"
                label="手机号"
                rules={[
                  { required: true, message: '请输入手机号' },
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                ]}
              >
                <Input placeholder="请输入手机号" maxLength={11} />
              </Form.Item>

              <Form.Item
                name="receiverAddress"
                label="收货地址"
                rules={[{ required: true, message: '请输入收货地址' }]}
              >
                <Input.TextArea placeholder="请输入收货地址" rows={3} />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={submitting}
                  disabled={!canExchange}
                >
                  {balance < totalPoints ? '积分不足' : product.stock < quantity ? '库存不足' : '确认兑换'}
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ExchangeForm;
