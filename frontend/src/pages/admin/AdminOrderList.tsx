import React, { useEffect, useState } from 'react';
import { Table, Tag, Pagination, Empty, Spin, Card, Select, Button, Modal, Form, Input, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import { exchangeOrderApi } from '../../services/exchangeOrder';
import { ExchangeOrder, OrderStatus } from '../../types';

const AdminOrderList: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<ExchangeOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [shipModalVisible, setShipModalVisible] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState<number | null>(null);
  const [shipForm] = Form.useForm();
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [page, pageSize, statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params: any = { page, pageSize };
      if (statusFilter) params.status = statusFilter;
      const res = await exchangeOrderApi.getList(params);
      if (res.success) {
        setOrders(res.data?.list || []);
        setTotal(res.data?.total || 0);
      }
    } catch (error) {
      console.error('Fetch orders error:', error);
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

  const handleShip = (id: number) => {
    setCurrentOrderId(id);
    setShipModalVisible(true);
  };

  const handleShipSubmit = async () => {
    if (!currentOrderId) return;
    try {
      const values = await shipForm.validateFields();
      setActionLoading(true);
      const res = await exchangeOrderApi.ship(currentOrderId, values);
      if (res.success) {
        message.success('发货成功');
        setShipModalVisible(false);
        shipForm.resetFields();
        setCurrentOrderId(null);
        fetchOrders();
      }
    } catch (error) {
      console.error('Ship error:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const columns: ColumnsType<ExchangeOrder> = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
    },
    {
      title: '会员',
      dataIndex: ['user', 'name'],
      key: 'userName',
      width: 100,
      render: (_, record) => record.user?.name || '-',
    },
    {
      title: '商品名称',
      dataIndex: 'productNameSnapshot',
      key: 'productNameSnapshot',
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
    },
    {
      title: '消耗积分',
      dataIndex: 'totalPoints',
      key: 'totalPoints',
      width: 100,
      render: (points: number) => <span style={{ color: '#faad14', fontWeight: 'bold' }}>{points} 分</span>,
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: OrderStatus) => getStatusTag(status),
    },
    {
      title: '收货人',
      dataIndex: 'receiverName',
      key: 'receiverName',
      width: 100,
    },
    {
      title: '物流单号',
      dataIndex: 'trackingNo',
      key: 'trackingNo',
      width: 150,
      render: (trackingNo?: string) => trackingNo || '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (time: string) => new Date(time).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <div>
          <Button type="link" onClick={() => navigate(`/my-orders/${record.id}`)}>
            详情
          </Button>
          {record.status === OrderStatus.PENDING_SHIPMENT && (
            <Button type="link" onClick={() => handleShip(record.id)}>
              发货
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>订单管理</h2>
      <Card>
        <div style={{ marginBottom: 16 }}>
          <Select
            placeholder="订单状态"
            style={{ width: 150 }}
            allowClear
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
            options={[
              { value: OrderStatus.PENDING_SHIPMENT, label: '待发货' },
              { value: OrderStatus.SHIPPED, label: '已发货' },
              { value: OrderStatus.COMPLETED, label: '已完成' },
              { value: OrderStatus.CANCELLED, label: '已取消' },
            ]}
          />
        </div>
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="id"
          loading={loading}
          pagination={false}
          locale={{ emptyText: <Empty description="暂无订单" /> }}
        />
        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <Pagination
            current={page}
            pageSize={pageSize}
            total={total}
            showSizeChanger
            showQuickJumper
            showTotal={(t) => `共 ${t} 条`}
            onChange={(p, ps) => {
              setPage(p);
              setPageSize(ps);
            }}
          />
        </div>
      </Card>

      <Modal
        title="发货"
        open={shipModalVisible}
        onOk={handleShipSubmit}
        onCancel={() => {
          setShipModalVisible(false);
          shipForm.resetFields();
          setCurrentOrderId(null);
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

export default AdminOrderList;
