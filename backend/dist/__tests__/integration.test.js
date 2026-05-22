"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const index_1 = __importDefault(require("../index"));
const setup_1 = require("./setup");
const auth_1 = require("../middleware/auth");
let adminToken;
let member1Token;
let member2Token;
beforeEach(async () => {
    const admin = await setup_1.prisma.user.findUnique({ where: { username: 'admin' } });
    const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
    const member2 = await setup_1.prisma.user.findUnique({ where: { username: 'member2' } });
    if (admin)
        adminToken = (0, auth_1.generateToken)({ userId: admin.id, username: admin.username, role: admin.role });
    if (member1)
        member1Token = (0, auth_1.generateToken)({ userId: member1.id, username: member1.username, role: member1.role });
    if (member2)
        member2Token = (0, auth_1.generateToken)({ userId: member2.id, username: member2.username, role: member2.role });
});
describe('积分商品管理测试', () => {
    it('商品名称重复时新增失败', async () => {
        await setup_1.prisma.pointsProduct.create({
            data: {
                name: '测试商品',
                points: 100,
                stock: 10,
                limitPerUser: 1,
                status: 'DRAFT',
            },
        });
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/points-products')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            name: '测试商品',
            points: 200,
            stock: 20,
            limitPerUser: 2,
        });
        expect(res.status).toBe(400);
        expect(res.body.message).toBe('商品名称已存在');
    });
    it('兑换积分小于等于0时新增失败', async () => {
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/points-products')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            name: '测试商品2',
            points: 0,
            stock: 10,
            limitPerUser: 1,
        });
        expect(res.status).toBe(400);
    });
    it('已上架商品不能直接删除', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '已上架商品',
                points: 100,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const res = await (0, supertest_1.default)(index_1.default)
            .delete(`/api/points-products/${product.id}`)
            .set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(400);
        expect(res.body.message).toContain('已上架商品不能直接删除');
    });
    it('普通会员不能创建商品', async () => {
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/points-products')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            name: '测试商品3',
            points: 100,
            stock: 10,
            limitPerUser: 1,
        });
        expect(res.status).toBe(403);
    });
    it('商品列表支持搜索和分页', async () => {
        await setup_1.prisma.pointsProduct.createMany({
            data: [
                { name: '商品A', points: 100, stock: 10, limitPerUser: 1, status: 'DRAFT' },
                { name: '商品B', points: 200, stock: 20, limitPerUser: 2, status: 'PUBLISHED' },
                { name: '商品C', points: 300, stock: 0, limitPerUser: 1, status: 'PUBLISHED' },
            ],
        });
        const res = await (0, supertest_1.default)(index_1.default)
            .get('/api/points-products?page=1&pageSize=10&status=PUBLISHED')
            .set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.total).toBe(2);
    });
    it('会员端只能看到已上架且库存大于0的商品', async () => {
        await setup_1.prisma.pointsProduct.createMany({
            data: [
                { name: '商城商品A', points: 100, stock: 10, limitPerUser: 1, status: 'PUBLISHED' },
                { name: '商城商品B', points: 200, stock: 0, limitPerUser: 2, status: 'PUBLISHED' },
                { name: '商城商品C', points: 300, stock: 5, limitPerUser: 1, status: 'DRAFT' },
            ],
        });
        const res = await (0, supertest_1.default)(index_1.default)
            .get('/api/points-products/mall')
            .set('Authorization', `Bearer ${member1Token}`);
        expect(res.status).toBe(200);
        expect(res.body.data.length).toBe(1);
        expect(res.body.data[0].name).toBe('商城商品A');
    });
});
describe('兑换下单测试', () => {
    it('库存不足时下单失败', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '库存不足商品',
                points: 100,
                stock: 1,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 2,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        expect(res.status).toBe(400);
        expect(res.body.message).toBe('库存不足');
    });
    it('积分不足时下单失败', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '积分不足商品',
                points: 10000,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        expect(res.status).toBe(400);
        expect(res.body.message).toBe('积分余额不足');
    });
    it('下架商品不能被兑换', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '下架商品',
                points: 100,
                stock: 10,
                limitPerUser: 1,
                status: 'UNPUBLISHED',
            },
        });
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        expect(res.status).toBe(400);
        expect(res.body.message).toBe('商品未上架，无法兑换');
    });
    it('兑换成功后会扣减积分和库存，并生成消费积分流水', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '可兑换商品',
                points: 500,
                stock: 10,
                limitPerUser: 2,
                status: 'PUBLISHED',
            },
        });
        const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
        if (!member1)
            throw new Error('会员不存在');
        const beforeAccount = await setup_1.prisma.pointsAccount.findUnique({ where: { userId: member1.id } });
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 2,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        const afterProduct = await setup_1.prisma.pointsProduct.findUnique({ where: { id: product.id } });
        expect(afterProduct?.stock).toBe(8);
        const afterAccount = await setup_1.prisma.pointsAccount.findUnique({ where: { userId: member1.id } });
        expect(afterAccount?.balance).toBe((beforeAccount?.balance || 0) - 1000);
        const flow = await setup_1.prisma.pointsFlow.findFirst({
            where: { userId: member1.id, type: 'CONSUME' },
            orderBy: { createdAt: 'desc' },
        });
        expect(flow).not.toBeNull();
        expect(flow?.points).toBe(1000);
    });
    it('同一会员不能突破每人限兑数量', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '限量商品',
                points: 100,
                stock: 10,
                limitPerUser: 2,
                status: 'PUBLISHED',
            },
        });
        await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 2,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        expect(res.status).toBe(400);
        expect(res.body.message).toContain('每人限兑');
    });
});
describe('订单取消测试', () => {
    it('取消待发货订单后会退回积分、恢复库存，并生成退回积分流水', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '可取消商品',
                points: 500,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
        if (!member1)
            throw new Error('会员不存在');
        const orderRes = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        const orderId = orderRes.body.data.id;
        const beforeAccount = await setup_1.prisma.pointsAccount.findUnique({ where: { userId: member1.id } });
        const beforeProduct = await setup_1.prisma.pointsProduct.findUnique({ where: { id: product.id } });
        const cancelRes = await (0, supertest_1.default)(index_1.default)
            .post(`/api/exchange-orders/${orderId}/cancel`)
            .set('Authorization', `Bearer ${member1Token}`);
        expect(cancelRes.status).toBe(200);
        expect(cancelRes.body.data.status).toBe('CANCELLED');
        expect(cancelRes.body.data.cancelledAt).not.toBeNull();
        const afterProduct = await setup_1.prisma.pointsProduct.findUnique({ where: { id: product.id } });
        expect(afterProduct?.stock).toBe((beforeProduct?.stock || 0) + 1);
        const afterAccount = await setup_1.prisma.pointsAccount.findUnique({ where: { userId: member1.id } });
        expect(afterAccount?.balance).toBe((beforeAccount?.balance || 0) + 500);
        const flow = await setup_1.prisma.pointsFlow.findFirst({
            where: { userId: member1.id, type: 'REFUND' },
            orderBy: { createdAt: 'desc' },
        });
        expect(flow).not.toBeNull();
        expect(flow?.points).toBe(500);
    });
    it('同一个订单重复取消不会重复退积分或重复恢复库存', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '重复取消商品',
                points: 500,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
        if (!member1)
            throw new Error('会员不存在');
        const orderRes = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        const orderId = orderRes.body.data.id;
        await (0, supertest_1.default)(index_1.default)
            .post(`/api/exchange-orders/${orderId}/cancel`)
            .set('Authorization', `Bearer ${member1Token}`);
        const afterFirstCancelAccount = await setup_1.prisma.pointsAccount.findUnique({ where: { userId: member1.id } });
        const afterFirstCancelProduct = await setup_1.prisma.pointsProduct.findUnique({ where: { id: product.id } });
        const secondCancelRes = await (0, supertest_1.default)(index_1.default)
            .post(`/api/exchange-orders/${orderId}/cancel`)
            .set('Authorization', `Bearer ${member1Token}`);
        expect(secondCancelRes.status).toBe(200);
        const afterSecondCancelAccount = await setup_1.prisma.pointsAccount.findUnique({ where: { userId: member1.id } });
        const afterSecondCancelProduct = await setup_1.prisma.pointsProduct.findUnique({ where: { id: product.id } });
        expect(afterSecondCancelAccount?.balance).toBe(afterFirstCancelAccount?.balance);
        expect(afterSecondCancelProduct?.stock).toBe(afterFirstCancelProduct?.stock);
    });
    it('已发货订单不能取消', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '已发货商品',
                points: 500,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
        if (!member1)
            throw new Error('会员不存在');
        const orderRes = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        const orderId = orderRes.body.data.id;
        await (0, supertest_1.default)(index_1.default)
            .post(`/api/exchange-orders/${orderId}/ship`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            logisticsCompany: '顺丰',
            trackingNo: 'SF123456789',
        });
        const cancelRes = await (0, supertest_1.default)(index_1.default)
            .post(`/api/exchange-orders/${orderId}/cancel`)
            .set('Authorization', `Bearer ${member1Token}`);
        expect(cancelRes.status).toBe(400);
        expect(cancelRes.body.message).toBe('当前订单状态无法取消');
    });
});
describe('发货与完成测试', () => {
    it('发货时未填写物流公司或物流单号会失败', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '待发货商品',
                points: 500,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
        if (!member1)
            throw new Error('会员不存在');
        const orderRes = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        const orderId = orderRes.body.data.id;
        const res = await (0, supertest_1.default)(index_1.default)
            .post(`/api/exchange-orders/${orderId}/ship`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({});
        expect(res.status).toBe(400);
    });
    it('发货成功后订单状态变为已发货', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '发货测试商品',
                points: 500,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
        if (!member1)
            throw new Error('会员不存在');
        const orderRes = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        const orderId = orderRes.body.data.id;
        const shipRes = await (0, supertest_1.default)(index_1.default)
            .post(`/api/exchange-orders/${orderId}/ship`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            logisticsCompany: '顺丰',
            trackingNo: 'SF123456789',
        });
        expect(shipRes.status).toBe(200);
        expect(shipRes.body.data.status).toBe('SHIPPED');
        expect(shipRes.body.data.shippedAt).not.toBeNull();
        expect(shipRes.body.data.logisticsCompany).toBe('顺丰');
        expect(shipRes.body.data.trackingNo).toBe('SF123456789');
    });
    it('确认收货后订单状态变为已完成', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '确认收货商品',
                points: 500,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
        if (!member1)
            throw new Error('会员不存在');
        const orderRes = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        const orderId = orderRes.body.data.id;
        await (0, supertest_1.default)(index_1.default)
            .post(`/api/exchange-orders/${orderId}/ship`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            logisticsCompany: '顺丰',
            trackingNo: 'SF123456789',
        });
        const confirmRes = await (0, supertest_1.default)(index_1.default)
            .post(`/api/exchange-orders/${orderId}/confirm`)
            .set('Authorization', `Bearer ${member1Token}`);
        expect(confirmRes.status).toBe(200);
        expect(confirmRes.body.data.status).toBe('COMPLETED');
        expect(confirmRes.body.data.completedAt).not.toBeNull();
    });
});
describe('权限控制测试', () => {
    it('会员不能查看其他会员的订单', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '权限测试商品',
                points: 500,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
        if (!member1)
            throw new Error('会员不存在');
        const orderRes = await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        const orderId = orderRes.body.data.id;
        const res = await (0, supertest_1.default)(index_1.default)
            .get(`/api/exchange-orders/${orderId}`)
            .set('Authorization', `Bearer ${member2Token}`);
        expect(res.status).toBe(403);
    });
    it('会员不能查看其他会员的积分流水', async () => {
        const member1 = await setup_1.prisma.user.findUnique({ where: { username: 'member1' } });
        const member2 = await setup_1.prisma.user.findUnique({ where: { username: 'member2' } });
        if (!member1 || !member2)
            throw new Error('会员不存在');
        const res = await (0, supertest_1.default)(index_1.default)
            .get(`/api/points-accounts/${member1.id}/flows`)
            .set('Authorization', `Bearer ${member2Token}`);
        expect(res.status).toBe(403);
    });
    it('未登录用户不能访问受保护接口', async () => {
        const res = await (0, supertest_1.default)(index_1.default).get('/api/points-accounts/me');
        expect(res.status).toBe(401);
    });
    it('管理员可以查看所有订单', async () => {
        const product = await setup_1.prisma.pointsProduct.create({
            data: {
                name: '管理员查看商品',
                points: 500,
                stock: 10,
                limitPerUser: 1,
                status: 'PUBLISHED',
            },
        });
        await (0, supertest_1.default)(index_1.default)
            .post('/api/exchange-orders')
            .set('Authorization', `Bearer ${member1Token}`)
            .send({
            productId: product.id,
            quantity: 1,
            receiverName: '张三',
            receiverPhone: '13800000000',
            receiverAddress: '北京市朝阳区',
        });
        const res = await (0, supertest_1.default)(index_1.default)
            .get('/api/exchange-orders')
            .set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });
});
