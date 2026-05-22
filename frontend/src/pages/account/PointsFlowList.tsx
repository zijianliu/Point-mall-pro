import React, { useEffect, useState } from 'react';
import { Table, Tag, Pagination, Empty, Spin, Card } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { pointsAccountApi } from '../../services/pointsAccount';
import { useAuth } from '../../context/AuthContext';
import { PointsFlow, PointsFlowType } from '../../types';

const PointsFlowList: React.FC = () => {
  const { user } = useAuth();
  const [flows, setFlows] = useState<PointsFlow[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    if (user) {
      fetchFlows();
    }
  }, [user, page, pageSize]);

  const fetchFlows = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await pointsAccountApi.getFlows(user.id, { page, pageSize });
      if (res.success) {
        setFlows(res.data?.list || []);
        setTotal(res.data?.total || 0);
      }
    } catch (error) {
      console.error('Fetch flows error:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<PointsFlow> = [
    {
      title: '流水编号',
      dataIndex: 'flowNo',
      key: 'flowNo',
      width: 180,
    },
    {
      title: '变动类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: PointsFlowType) => {
        if (type === PointsFlowType.EARN) return <Tag color="green">获得积分</Tag>;
        if (type === PointsFlowType.CONSUME) return <Tag color="red">消费积分</Tag>;
        if (type === PointsFlowType.REFUND) return <Tag color="orange">退回积分</Tag>;
        return <Tag>{type}</Tag>;
      },
    },
    {
      title: '变动积分',
      dataIndex: 'points',
      key: 'points',
      width: 100,
      render: (points: number, record: PointsFlow) => {
        const color = record.type === PointsFlowType.CONSUME ? '#ff4d4f' : '#52c41a';
        const sign = record.type === PointsFlowType.CONSUME ? '-' : '+';
        return <span style={{ color, fontWeight: 'bold' }}>{sign}{points}</span>;
      },
    },
    {
      title: '变动前积分',
      dataIndex: 'beforePoints',
      key: 'beforePoints',
      width: 100,
    },
    {
      title: '变动后积分',
      dataIndex: 'afterPoints',
      key: 'afterPoints',
      width: 100,
    },
    {
      title: '关联订单',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
      render: (orderNo?: string) => orderNo || '-',
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      render: (remark?: string) => remark || '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (time: string) => new Date(time).toLocaleString('zh-CN'),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>积分流水</h2>
      <Card>
        <Table
          columns={columns}
          dataSource={flows}
          rowKey="id"
          loading={loading}
          pagination={false}
          locale={{ emptyText: <Empty description="暂无流水记录" /> }}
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

export default PointsFlowList;
