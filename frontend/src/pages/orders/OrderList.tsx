import React, { useEffect, useState } from 'react';
import { Table, Tag, Pagination, Empty, Spin, Card, Select, Button } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import { exchangeOrderApi } from '../../services/exchangeOrder';
import { useAuth } from '../../context/AuthContext';
import { ExchangeOrder, OrderStatus, Role } from '../../types';

const OrderList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState<ExchangeOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);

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

  const columns: ColumnsType<ExchangeOrder> = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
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
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (time: string) => new Date(time).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button type="link" onClick={() => navigate(`/my-orders/${record.id}`)}>
          详情
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>我的兑换订单</h2>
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
    </div>
  );
};

export default OrderList;
