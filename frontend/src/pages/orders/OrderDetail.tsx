import React, { useEffect, useState } from 'react';
import { Card, Descriptions, Tag, Button, Spin, message, Modal, Form, Input } from 'antd';
import { ArrowLeftOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { exchangeOrderApi } from '../../services/exchangeOrder';
import { useAuth } from '../../context/AuthContext';
import { ExchangeOrder, OrderStatus, Role } from '../../types';

const { confirm } = Modal;

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState<ExchangeOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [shipModalVisible, setShipModalVisible] = useState(false);
  const [shipForm] = Form.useForm();

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await exchangeOrderApi.getDetail(parseInt(id!));
      if (res.success) {
        setOrder(res.data || null);
      }
    } catch (error) {
      console.error('Fetch order error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusTag = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING_SHIPMENT:
        return <Tag color="orange">待发货</Tag>;
      case OrderStatus.SHIPPED:
        return <Tag color="blue">已发货</Tag>;
      case OrderStatus.COMPLETED:
        return <Tag color="green">已完成</Tag>;
      case OrderStatus.CANCELLED:
        return <Tag color="default">已取消</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const handleCancel = () => {
    if (!order) return;
    confirm({
      title: '确认取消订单',
      icon: <ExclamationCircleOutlined />,
      content: '取消订单后将退回积分，是否确认？',
      onOk: async () => {
        setActionLoading(true);
        try {
          const res = await exchangeOrderApi.cancel(order.id);
          if (res.success) {
            message.success('取消成功');
            fetchOrder();
          }
        } catch (error) {
          console.error('Cancel order error:', error);
        } finally {
          setActionLoading(false);
        }
      },
    });
  };

  const handleConfirmReceive = async () => {
    if (!order) return;
    setActionLoading(true);
    try {
      const res = await exchangeOrderApi.confirm(order.id);
      if (res.success) {
        message.success('确认收货成功');
        fetchOrder();
      }
    } catch (error) {
      console.error('Confirm receive error:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleShip = () => {
    setShipModalVisible(true);
  };

  const handleShipSubmit = async () => {
    if (!order) return;
    try {
      const values = await shipForm.validateFields();
      setActionLoading(true);
      const res = await exchangeOrderApi.ship(order.id, values);
      if (res.success) {
        message.success('发货成功');
        setShipModalVisible(false);
        shipForm.resetFields();
        fetchOrder();
      }
    } catch (error) {
      console.error('Ship error:', error);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !order) {
    return <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>;
  }

  const isAdmin = user?.role === Role.ADMIN;

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        style={{ marginBottom: 16 }}
        onClick={() => navigate('/my-orders')}
      >
        返回订单列表
      </Button>
      <Card title={`订单详情 - ${order.orderNo}`}>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="订单编号">{order.orderNo}</Descriptions.Item>
          <Descriptions.Item label="订单状态">{getStatusTag(order.status)}</Descriptions.Item>
          <Descriptions.Item label="商品名称">{order.productNameSnapshot}</Descriptions.Item>
          <Descriptions.Item label="兑换积分">{order.pointsSnapshot} 积分/件</Descriptions.Item>
          <Descriptions.Item label="兑换数量">{order.quantity} 件</Descriptions.Item>
          <Descriptions.Item label="消耗总积分">
            <span style={{ color: '#faad14', fontWeight: 'bold' }}>{order.totalPoints} 积分</span>
          </Descriptions.Item>
          <Descriptions.Item label="收货人">{order.receiverName || '-'}</Descriptions.Item>
          <Descriptions.Item label="手机号">{order.receiverPhone || '-'}</Descriptions.Item>
          <Descriptions.Item label="收货地址" span={2}>{order.receiverAddress || '-'}</Descriptions.Item>
          {order.logisticsCompany && (
            <Descriptions.Item label="物流公司">{order.logisticsCompany}</Descriptions.Item>
          )}
          {order.trackingNo && (
            <Descriptions.Item label="物流单号">{order.trackingNo}</Descriptions.Item>
          )}
          <Descriptions.Item label="创建时间">{new Date(order.createdAt).toLocaleString('zh-CN')}</Descriptions.Item>
          {order.shippedAt && (
            <Descriptions.Item label="发货时间">{new Date(order.shippedAt).toLocaleString('zh-CN')}</Descriptions.Item>
          )}
          {order.completedAt && (
            <Descriptions.Item label="完成时间">{new Date(order.completedAt).toLocaleString('zh-CN')}</Descriptions.Item>
          )}
          {order.cancelledAt && (
            <Descriptions.Item label="取消时间">{new Date(order.cancelledAt).toLocaleString('zh-CN')}</Descriptions.Item>
          )}
        </Descriptions>

        <div style={{ marginTop: 24 }}>
          {order.status === OrderStatus.PENDING_SHIPMENT && (
            <>
              {isAdmin ? (
                <Button type="primary" loading={actionLoading} onClick={handleShip}>
                  发货
                </Button>
              ) : (
                <Button danger loading={actionLoading} onClick={handleCancel}>
                  取消订单
                </Button>
              )}
              {isAdmin && (
                <Button danger loading={actionLoading} onClick={handleCancel} style={{ marginLeft: 8 }}>
                  取消订单
                </Button>
              )}
            </>
          )}
          {order.status === OrderStatus.SHIPPED && !isAdmin && (
            <Button type="primary" loading={actionLoading} onClick={handleConfirmReceive}>
              确认收货
            </Button>
          )}
        </div>
      </Card>

      <Modal
        title="发货"
        open={shipModalVisible}
        onOk={handleShipSubmit}
        onCancel={() => {
          setShipModalVisible(false);
          shipForm.resetFields();
        }}
        confirmLoading={actionLoading}
      >
        <Form form={shipForm} layout="vertical">
          <Form.Item
            name="logisticsCompany"
            label="物流公司"
            rules={[{ required: true, message: '请输入物流公司' }]}
          >
            <Input placeholder="请输入物流公司" />
          </Form.Item>
          <Form.Item
            name="trackingNo"
            label="物流单号"
            rules={[{ required: true, message: '请输入物流单号' }]}
          >
            <Input placeholder="请输入物流单号" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default OrderDetail;
