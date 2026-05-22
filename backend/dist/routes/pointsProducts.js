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
router.get('/', auth_1.authenticateToken, (0, auth_1.requireRoles)([enums_1.Role.ADMIN]), [
    (0, express_validator_1.query)('page').optional().isInt({ min: 1 }).toInt(),
    (0, express_validator_1.query)('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
    (0, express_validator_1.query)('name').optional().isString(),
    (0, express_validator_1.query)('status').optional().isString(),
    (0, express_validator_1.query)('stockStatus').optional().isString(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    const { page = 1, pageSize = 10, name, status, stockStatus } = req.query;
    const where = {};
    if (name) {
        where.name = { contains: name };
    }
    if (status) {
        where.status = status;
    }
    if (stockStatus === 'in_stock') {
        where.stock = { gt: 0 };
    }
    else if (stockStatus === 'out_of_stock') {
        where.stock = 0;
    }
    const [products, total] = await Promise.all([
        prisma_1.default.pointsProduct.findMany({
            where,
            skip: (page - 1) * pageSize,
            take: pageSize,
            orderBy: { sortOrder: 'asc' },
        }),
        prisma_1.default.pointsProduct.count({ where }),
    ]);
    res.json({
        success: true,
        data: { list: products, total, page, pageSize },
    });
});
router.get('/mall', auth_1.authenticateToken, async (req, res) => {
    const products = await prisma_1.default.pointsProduct.findMany({
        where: {
            status: enums_1.PointsProductStatus.PUBLISHED,
            stock: { gt: 0 },
        },
        orderBy: { sortOrder: 'asc' },
    });
    res.json({ success: true, data: products });
});
router.get('/:id', auth_1.authenticateToken, async (req, res) => {
    const id = parseInt(req.params.id);
    const product = await prisma_1.default.pointsProduct.findUnique({ where: { id } });
    if (!product) {
        return res.status(404).json({ success: false, message: '商品不存在' });
    }
    res.json({ success: true, data: product });
});
router.post('/', auth_1.authenticateToken, (0, auth_1.requireRoles)([enums_1.Role.ADMIN]), [
    (0, express_validator_1.body)('name').notEmpty().withMessage('商品名称不能为空'),
    (0, express_validator_1.body)('points').isInt({ min: 1 }).withMessage('兑换积分必须大于0'),
    (0, express_validator_1.body)('stock').isInt({ min: 0 }).withMessage('库存必须大于等于0'),
    (0, express_validator_1.body)('limitPerUser').isInt({ min: 1 }).withMessage('每人限兑数量必须大于0'),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    const { name, imageUrl, description, points, stock, limitPerUser, status, sortOrder } = req.body;
    const existing = await prisma_1.default.pointsProduct.findUnique({ where: { name } });
    if (existing) {
        return res.status(400).json({ success: false, message: '商品名称已存在' });
    }
    const product = await prisma_1.default.pointsProduct.create({
        data: {
            name,
            imageUrl,
            description,
            points,
            stock,
            limitPerUser,
            status: status || enums_1.PointsProductStatus.DRAFT,
            sortOrder: sortOrder || 0,
        },
    });
    res.json({ success: true, data: product, message: '创建成功' });
});
router.put('/:id', auth_1.authenticateToken, (0, auth_1.requireRoles)([enums_1.Role.ADMIN]), [
    (0, express_validator_1.body)('name').optional().notEmpty().withMessage('商品名称不能为空'),
    (0, express_validator_1.body)('points').optional().isInt({ min: 1 }).withMessage('兑换积分必须大于0'),
    (0, express_validator_1.body)('stock').optional().isInt({ min: 0 }).withMessage('库存必须大于等于0'),
    (0, express_validator_1.body)('limitPerUser').optional().isInt({ min: 1 }).withMessage('每人限兑数量必须大于0'),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    const id = parseInt(req.params.id);
    const { name, imageUrl, description, points, stock, limitPerUser, status, sortOrder } = req.body;
    const existing = await prisma_1.default.pointsProduct.findUnique({ where: { id } });
    if (!existing) {
        return res.status(404).json({ success: false, message: '商品不存在' });
    }
    if (name && name !== existing.name) {
        const duplicate = await prisma_1.default.pointsProduct.findUnique({ where: { name } });
        if (duplicate) {
            return res.status(400).json({ success: false, message: '商品名称已存在' });
        }
    }
    const updateData = {};
    if (name !== undefined)
        updateData.name = name;
    if (imageUrl !== undefined)
        updateData.imageUrl = imageUrl;
    if (description !== undefined)
        updateData.description = description;
    if (points !== undefined)
        updateData.points = points;
    if (stock !== undefined)
        updateData.stock = stock;
    if (limitPerUser !== undefined)
        updateData.limitPerUser = limitPerUser;
    if (status !== undefined)
        updateData.status = status;
    if (sortOrder !== undefined)
        updateData.sortOrder = sortOrder;
    const product = await prisma_1.default.pointsProduct.update({
        where: { id },
        data: updateData,
    });
    res.json({ success: true, data: product, message: '更新成功' });
});
router.put('/:id/publish', auth_1.authenticateToken, (0, auth_1.requireRoles)([enums_1.Role.ADMIN]), async (req, res) => {
    const id = parseInt(req.params.id);
    const existing = await prisma_1.default.pointsProduct.findUnique({ where: { id } });
    if (!existing) {
        return res.status(404).json({ success: false, message: '商品不存在' });
    }
    const product = await prisma_1.default.pointsProduct.update({
        where: { id },
        data: { status: enums_1.PointsProductStatus.PUBLISHED },
    });
    res.json({ success: true, data: product, message: '上架成功' });
});
router.put('/:id/unpublish', auth_1.authenticateToken, (0, auth_1.requireRoles)([enums_1.Role.ADMIN]), async (req, res) => {
    const id = parseInt(req.params.id);
    const existing = await prisma_1.default.pointsProduct.findUnique({ where: { id } });
    if (!existing) {
        return res.status(404).json({ success: false, message: '商品不存在' });
    }
    const product = await prisma_1.default.pointsProduct.update({
        where: { id },
        data: { status: enums_1.PointsProductStatus.UNPUBLISHED },
    });
    res.json({ success: true, data: product, message: '下架成功' });
});
router.delete('/:id', auth_1.authenticateToken, (0, auth_1.requireRoles)([enums_1.Role.ADMIN]), async (req, res) => {
    const id = parseInt(req.params.id);
    const existing = await prisma_1.default.pointsProduct.findUnique({ where: { id } });
    if (!existing) {
        return res.status(404).json({ success: false, message: '商品不存在' });
    }
    if (existing.status === enums_1.PointsProductStatus.PUBLISHED) {
        return res.status(400).json({ success: false, message: '已上架商品不能直接删除，请先下架' });
    }
    await prisma_1.default.pointsProduct.delete({ where: { id } });
    res.json({ success: true, message: '删除成功' });
});
exports.default = router;
