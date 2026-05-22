import React, { useEffect, useState } from 'react';
import { Form, Input, InputNumber, Select, Button, Card, message, Spin } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { pointsProductApi } from '../../services/pointsProduct';
import { PointsProduct, PointsProductStatus } from '../../types';

interface AdminProductFormProps {
  mode: 'create' | 'edit';
}

const AdminProductForm: React.FC<AdminProductFormProps> = ({ mode }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [product, setProduct] = useState<PointsProduct | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (mode === 'edit' && id) {
      fetchProduct();
    }
  }, [mode, id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await pointsProductApi.getDetail(parseInt(id!));
      if (res.success && res.data) {
        setProduct(res.data);
        form.setFieldsValue({
          name: res.data.name,
          imageUrl: res.data.imageUrl,
          description: res.data.description,
          points: res.data.points,
          stock: res.data.stock,
          limitPerUser: res.data.limitPerUser,
          status: res.data.status,
          sortOrder: res.data.sortOrder,
        });
      }
    } catch (error) {
      console.error('Fetch product error:', error);
    } finally {
      setLoading(false);
    }
  };

  const onFinish = async (values: any) => {
    setSubmitting(true);
    try {
      if (mode === 'create') {
        const res = await pointsProductApi.create(values);
        if (res.success) {
          message.success('创建成功');
          navigate('/admin/products');
        }
      } else {
        const res = await pointsProductApi.update(parseInt(id!), values);
        if (res.success) {
          message.success('更新成功');
          navigate('/admin/products');
        }
      }
    } catch (error) {
      console.error('Submit error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>;
  }

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        style={{ marginBottom: 16 }}
        onClick={() => navigate('/admin/products')}
      >
        返回商品列表
      </Button>
      <Card title={mode === 'create' ? '新增商品' : '编辑商品'}>
        <Form
          form={form}
          onFinish={onFinish}
          layout="vertical"
          size="large"
          style={{ maxWidth: 600 }}
        >
          <Form.Item
            name="name"
            label="商品名称"
            rules={[{ required: true, message: '请输入商品名称' }]}
          >
            <Input placeholder="请输入商品名称" maxLength={100} />
          </Form.Item>

          <Form.Item
            name="imageUrl"
            label="商品图片地址"
          >
            <Input placeholder="请输入商品图片URL" />
          </Form.Item>

          <Form.Item
            name="description"
            label="商品描述"
          >
            <Input.TextArea placeholder="请输入商品描述" rows={4} maxLength={500} />
          </Form.Item>

          <Form.Item
            name="points"
            label="兑换积分"
            rules={[
              { required: true, message: '请输入兑换积分' },
              { type: 'number', min: 1, message: '兑换积分必须大于0' },
            ]}
          >
            <InputNumber style={{ width: '100%' }} min={1} placeholder="请输入兑换积分" />
          </Form.Item>

          <Form.Item
            name="stock"
            label="库存"
            rules={[
              { required: true, message: '请输入库存' },
              { type: 'number', min: 0, message: '库存必须大于等于0' },
            ]}
          >
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入库存" />
          </Form.Item>

          <Form.Item
            name="limitPerUser"
            label="每人限兑数量"
            rules={[
              { required: true, message: '请输入每人限兑数量' },
              { type: 'number', min: 1, message: '每人限兑数量必须大于0' },
            ]}
          >
            <InputNumber style={{ width: '100%' }} min={1} placeholder="请输入每人限兑数量" />
          </Form.Item>

          <Form.Item
            name="status"
            label="商品状态"
            rules={[{ required: true, message: '请选择商品状态' }]}
          >
            <Select
              placeholder="请选择商品状态"
              options={[
                { value: PointsProductStatus.DRAFT, label: '草稿' },
                { value: PointsProductStatus.PUBLISHED, label: '已上架' },
                { value: PointsProductStatus.UNPUBLISHED, label: '已下架' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="sortOrder"
            label="排序值"
          >
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入排序值" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {mode === 'create' ? '创建' : '保存'}
            </Button>
            <Button style={{ marginLeft: 8 }} onClick={() => navigate('/admin/products')}>
              取消
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default AdminProductForm;
