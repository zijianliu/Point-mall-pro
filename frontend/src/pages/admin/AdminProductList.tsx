import React, { useEffect, useState } from 'react';
import { Table, Tag, Pagination, Empty, Spin, Card, Input, Select, Button, Space, Modal, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined, DownloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { pointsProductApi } from '../../services/pointsProduct';
import { PointsProduct, PointsProductStatus } from '../../types';

const { confirm } = Modal;

const AdminProductList: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<PointsProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [nameFilter, setNameFilter] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [stockFilter, setStockFilter] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetchProducts();
  }, [page, pageSize, nameFilter, statusFilter, stockFilter]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params: any = { page, pageSize };
      if (nameFilter) params.name = nameFilter;
      if (statusFilter) params.status = statusFilter;
      if (stockFilter) params.stockStatus = stockFilter;
      const res = await pointsProductApi.getList(params);
      if (res.success) {
        setProducts(res.data?.list || []);
        setTotal(res.data?.total || 0);
      }
    } catch (error) {
      console.error('Fetch products error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusTag = (status: PointsProductStatus) => {
    switch (status) {
      case PointsProductStatus.DRAFT:
        return <Tag color="orange">草稿</Tag>;
      case PointsProductStatus.PUBLISHED:
        return <Tag color="green">已上架</Tag>;
      case PointsProductStatus.UNPUBLISHED:
        return <Tag color="default">已下架</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const handlePublish = async (id: number) => {
    try {
      const res = await pointsProductApi.publish(id);
      if (res.success) {
        message.success('上架成功');
        fetchProducts();
      }
    } catch (error) {
      console.error('Publish error:', error);
    }
  };

  const handleUnpublish = async (id: number) => {
    try {
      const res = await pointsProductApi.unpublish(id);
      if (res.success) {
        message.success('下架成功');
        fetchProducts();
      }
    } catch (error) {
      console.error('Unpublish error:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await pointsProductApi.remove(id);
      if (res.success) {
        message.success('删除成功');
        fetchProducts();
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const columns: ColumnsType<PointsProduct> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '商品名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '兑换积分',
      dataIndex: 'points',
      key: 'points',
      width: 100,
      render: (points: number) => <span style={{ color: '#faad14', fontWeight: 'bold' }}>{points} 分</span>,
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      width: 80,
      render: (stock: number) => (
        <Tag color={stock > 0 ? 'green' : 'red'}>{stock}</Tag>
      ),
    },
    {
      title: '限兑',
      dataIndex: 'limitPerUser',
      key: 'limitPerUser',
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: PointsProductStatus) => getStatusTag(status),
    },
    {
      title: '排序',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      width: 60,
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
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => navigate(`/admin/products/${record.id}/edit`)}
          >
            编辑
          </Button>
          {record.status === PointsProductStatus.DRAFT || record.status === PointsProductStatus.UNPUBLISHED ? (
            <Button
              type="link"
              icon={<UploadOutlined />}
              onClick={() => handlePublish(record.id)}
            >
              上架
            </Button>
          ) : record.status === PointsProductStatus.PUBLISHED ? (
            <Button
              type="link"
              icon={<DownloadOutlined />}
              onClick={() => handleUnpublish(record.id)}
            >
              下架
            </Button>
          ) : null}
          {record.status !== PointsProductStatus.PUBLISHED && (
            <Popconfirm
              title="确定删除该商品？"
              onConfirm={() => handleDelete(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const handleSearch = () => {
    setPage(1);
    fetchProducts();
  };

  const handleReset = () => {
    setNameFilter(undefined);
    setStatusFilter(undefined);
    setStockFilter(undefined);
    setPage(1);
    setTimeout(fetchProducts, 0);
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>商品管理</h2>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
          <Input
            placeholder="商品名称"
            style={{ width: 200 }}
            allowClear
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            onPressEnter={handleSearch}
          />
          <Select
            placeholder="商品状态"
            style={{ width: 150 }}
            allowClear
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
            options={[
              { value: PointsProductStatus.DRAFT, label: '草稿' },
              { value: PointsProductStatus.PUBLISHED, label: '已上架' },
              { value: PointsProductStatus.UNPUBLISHED, label: '已下架' },
            ]}
          />
          <Select
            placeholder="库存状态"
            style={{ width: 150 }}
            allowClear
            value={stockFilter}
            onChange={(value) => setStockFilter(value)}
            options={[
              { value: 'in_stock', label: '有库存' },
              { value: 'out_of_stock', label: '无库存' },
            ]}
          />
          <Button type="primary" onClick={handleSearch}>搜索</Button>
          <Button onClick={handleReset}>重置</Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            style={{ marginLeft: 'auto' }}
            onClick={() => navigate('/admin/products/new')}
          >
            新增商品
          </Button>
        </div>
        <Table
          columns={columns}
          dataSource={products}
          rowKey="id"
          loading={loading}
          pagination={false}
          locale={{ emptyText: <Empty description="暂无商品" /> }}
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

export default AdminProductList;
