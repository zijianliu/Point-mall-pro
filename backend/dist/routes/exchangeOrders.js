"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const prisma_1 = __importDefault(require("../lib/prisma"));
const auth_1 = require("../middleware/auth");
const enums_1 = require("../types/enums");
const router = (0, express_1.Router)();
function generateOrderNo() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    return `PO${y}${m}${d}${rand}`;
}
function generateFlowNo() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    return `PF${y}${m}${d}${rand}`;
}
router.get('/', auth_1.authenticateToken, [
    (0, express_validator_1.query)('page').optional().isInt({ min: 1 }).toInt(),
    (0, express_validator_1.query)('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
    (0, express_validator_1.query)('status').optional().isString(),
], async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: '未登录' });
    }
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    const { page = 1, pageSize = 10, status } = req.query;
    const where = {};
    if (status) {
        where.status = status;
    }
    if (req.user.role !== enums_1.Role.ADMIN) {
        where.userId = req.user.userId;
    }
    const [orders, total] = await Promise.all([
        prisma_1.default.exchangeOrder.findMany({
            where,
            skip: (page - 1) * pageSize,
            take: pageSize,
            orderBy: { createdAt: 'desc' },
            include: {
                product: { select: { id: true, name: true, imageUrl: true } },
                user: { select: { id: true, name: true, username: true } },
            },
        }),
        prisma_1.default.exchangeOrder.count({ where }),
    ]);
    res.json({
        success: true,
        data: { list: orders, total, page, pageSize },
    });
});
router.get('/:id', auth_1.authenticateToken, async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: '未登录' });
    }
    const id = parseInt(req.params.id);
    const order = await prisma_1.default.exchangeOrder.findUnique({
        where: { id },
        include: {
            product: true,
            user: { select: { id: true, name: true, username: true } },
        },
    });
    if (!order) {
        return res.status(404).json({ success: false, message: '订单不存在' });
    }
    if (req.user.role !== enums_1.Role.ADMIN && req.user.userId !== order.userId) {
        return res.status(403).json({ success: false, message: '权限不足' });
    }
    res.json({ success: true, data: order });
});
router.post('/', auth_1.authenticateToken, [
    (0, express_validator_1.body)('productId').isInt({ min: 1 }).withMessage('商品ID不能为空'),
    (0, express_validator_1.body)('quantity').isInt({ min: 1 }).withMessage('兑换数量必须大于0'),
    (0, express_validator_1.body)('receiverName').notEmpty().withMessage('收货人不能为空'),
    (0, express_validator_1.body)('receiverPhone').notEmpty().withMessage('手机号不能为空'),
    (0, express_validator_1.body)('receiverAddress').notEmpty().withMessage('收货地址不能为空'),
], async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: '未登录' });
    }
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    const { productId, quantity, receiverName, receiverPhone, receiverAddress } = req.body;
    try {
        const result = await prisma_1.default.$transaction(async (tx) => {
            const product = await tx.pointsProduct.findUnique({
                where: { id: productId },
            });
            if (!product) {
                throw new Error('商品不存在');
            }
            if (product.status !== enums_1.PointsProductStatus.PUBLISHED) {
                throw new Error('商品未上架，无法兑换');
            }
            if (product.stock < quantity) {
                throw new Error('库存不足');
            }
            const account = await tx.pointsAccount.findUnique({
                where: { userId: req.user.userId },
            });
            if (!account) {
                throw new Error('积分账户不存在');
            }
            const totalPoints = product.points * quantity;
            if (account.balance < totalPoints) {
                throw new Error('积分余额不足');
            }
            const existingOrderSum = await tx.exchangeOrder.aggregate({
                where: {
                    userId: req.user.userId,
                    productId: productId,
                    status: { in: [enums_1.OrderStatus.PENDING_SHIPMENT, enums_1.OrderStatus.SHIPPED, enums_1.OrderStatus.COMPLETED] },
                },
                _sum: { quantity: true },
            });
            const existingQuantity = existingOrderSum._sum.quantity || 0;
            if (existingQuantity + quantity > product.limitPerUser) {
                throw new Error(`每人限兑${product.limitPerUser}件，已兑换${existingQuantity}件`);
            }
            const orderNo = generateOrderNo();
            const order = await tx.exchangeOrder.create({
                data: {
                    orderNo,
                    userId: req.user.userId,
                    productId: productId,
                    productNameSnapshot: product.name,
                    pointsSnapshot: product.points,
                    quantity,
                    totalPoints,
                    status: enums_1.OrderStatus.PENDING_SHIPMENT,
                    receiverName,
                    receiverPhone,
                    receiverAddress,
                },
            });
            await tx.pointsProduct.update({
                where: { id: productId },
                data: { stock: { decrement: quantity } },
            });
            const beforePoints = account.balance;
            const afterPoints = account.balance - totalPoints;
            await tx.pointsAccount.update({
                where: { userId: req.user.userId },
                data: {
                    balance: afterPoints,
                    totalConsumed: { increment: totalPoints },
                },
            });
            await tx.pointsFlow.create({
                data: {
                    flowNo: generateFlowNo(),
                    userId: req.user.userId,
                    type: enums_1.PointsFlowType.CONSUME,
                    points: totalPoints,
                    beforePoints,
                    afterPoints,
                    orderNo: order.orderNo,
                    remark: `兑换商品：${product.name} x${quantity}`,
                },
            });
            return order;
        });
        res.json({ success: true, data: result, message: '兑换成功' });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message || '兑换失败' });
    }
});
router.post('/:id/cancel', auth_1.authenticateToken, async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: '未登录' });
    }
    const id = parseInt(req.params.id);
    try {
        const result = await prisma_1.default.$transaction(async (tx) => {
            const order = await tx.exchangeOrder.findUnique({ where: { id } });
            if (!order) {
                throw new Error('订单不存在');
            }
            if (req.user.role !== enums_1.Role.ADMIN && req.user.userId !== order.userId) {
                throw new Error('权限不足');
            }
            if (order.status !== enums_1.OrderStatus.PENDING_SHIPMENT) {
                if (order.status === enums_1.OrderStatus.CANCELLED) {
                    return order;
                }
                throw new Error('当前订单状态无法取消');
            }
            const product = await tx.pointsProduct.findUnique({
                where: { id: order.productId },
            });
            if (!product) {
                throw new Error('商品不存在');
            }
            const account = await tx.pointsAccount.findUnique({
                where: { userId: order.userId },
            });
            if (!account) {
                throw new Error('积分账户不存在');
            }
            const beforePoints = account.balance;
            const afterPoints = account.balance + order.totalPoints;
            await tx.pointsProduct.update({
                where: { id: order.productId },
                data: { stock: { increment: order.quantity } },
            });
            await tx.pointsAccount.update({
                where: { userId: order.userId },
                data: {
                    balance: afterPoints,
                    totalConsumed: { decrement: order.totalPoints },
                },
            });
            await tx.pointsFlow.create({
                data: {
                    flowNo: generateFlowNo(),
                    userId: order.userId,
                    type: enums_1.PointsFlowType.REFUND,
                    points: order.totalPoints,
                    beforePoints,
                    afterPoints,
                    orderNo: order.orderNo,
                    remark: `取消订单退回积分：${order.productNameSnapshot} x${order.quantity}`,
                },
            });
            const updatedOrder = await tx.exchangeOrder.update({
                where: { id },
                data: {
                    status: enums_1.OrderStatus.CANCELLED,
                    cancelledAt: new Date(),
                },
            });
            return updatedOrder;
        });
        res.json({ success: true, data: result, message: '取消成功' });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message || '取消失败' });
    }
});
router.post('/:id/ship', auth_1.authenticateToken, (0, auth_1.requireRoles)([enums_1.Role.ADMIN]), [
    (0, express_validator_1.body)('logisticsCompany').notEmpty().withMessage('物流公司不能为空'),
    (0, express_validator_1.body)('trackingNo').notEmpty().withMessage('物流单号不能为空'),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    const id = parseInt(req.params.id);
    const { logisticsCompany, trackingNo } = req.body;
    const order = await prisma_1.default.exchangeOrder.findUnique({ where: { id } });
    if (!order) {
        return res.status(404).json({ success: false, message: '订单不存在' });
    }
    if (order.status !== enums_1.OrderStatus.PENDING_SHIPMENT) {
        return res.status(400).json({ success: false, message: '当前订单状态无法发货' });
    }
    const updated = await prisma_1.default.exchangeOrder.update({
        where: { id },
        data: {
            status: enums_1.OrderStatus.SHIPPED,
            logisticsCompany,
            trackingNo,
            shippedAt: new Date(),
        },
    });
    res.json({ success: true, data: updated, message: '发货成功' });
});
router.post('/:id/confirm', auth_1.authenticateToken, async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: '未登录' });
    }
    const id = parseInt(req.params.id);
    const order = await prisma_1.default.exchangeOrder.findUnique({ where: { id } });
    if (!order) {
        return res.status(404).json({ success: false, message: '订单不存在' });
    }
    if (req.user.userId !== order.userId) {
        return res.status(403).json({ success: false, message: '权限不足' });
    }
    if (order.status !== enums_1.OrderStatus.SHIPPED) {
        return res.status(400).json({ success: false, message: '当前订单状态无法确认收货' });
    }
    const updated = await prisma_1.default.exchangeOrder.update({
        where: { id },
        data: {
            status: enums_1.OrderStatus.COMPLETED,
            completedAt: new Date(),
        },
    });
    res.json({ success: true, data: updated, message: '确认收货成功' });
});
exports.default = router;
