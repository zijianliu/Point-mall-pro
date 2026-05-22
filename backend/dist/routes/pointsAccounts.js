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
router.get('/me', auth_1.authenticateToken, async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: '未登录' });
    }
    const account = await prisma_1.default.pointsAccount.findUnique({
        where: { userId: req.user.userId },
        include: { user: { select: { id: true, name: true, username: true } } },
    });
    if (!account) {
        const newAccount = await prisma_1.default.pointsAccount.create({
            data: { userId: req.user.userId },
            include: { user: { select: { id: true, name: true, username: true } } },
        });
        return res.json({ success: true, data: newAccount });
    }
    res.json({ success: true, data: account });
});
router.get('/:userId', auth_1.authenticateToken, async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: '未登录' });
    }
    const userId = parseInt(req.params.userId);
    if (req.user.role !== enums_1.Role.ADMIN && req.user.userId !== userId) {
        return res.status(403).json({ success: false, message: '权限不足' });
    }
    const account = await prisma_1.default.pointsAccount.findUnique({
        where: { userId },
        include: { user: { select: { id: true, name: true, username: true } } },
    });
    if (!account) {
        return res.status(404).json({ success: false, message: '积分账户不存在' });
    }
    res.json({ success: true, data: account });
});
router.get('/:userId/flows', auth_1.authenticateToken, [
    (0, express_validator_1.query)('page').optional().isInt({ min: 1 }).toInt(),
    (0, express_validator_1.query)('pageSize').optional().isInt({ min: 1, max: 100 }).toInt(),
], async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: '未登录' });
    }
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    const userId = parseInt(req.params.userId);
    const { page = 1, pageSize = 10 } = req.query;
    if (req.user.role !== enums_1.Role.ADMIN && req.user.userId !== userId) {
        return res.status(403).json({ success: false, message: '权限不足' });
    }
    const [flows, total] = await Promise.all([
        prisma_1.default.pointsFlow.findMany({
            where: { userId },
            skip: (page - 1) * pageSize,
            take: pageSize,
            orderBy: { createdAt: 'desc' },
        }),
        prisma_1.default.pointsFlow.count({ where: { userId } }),
    ]);
    res.json({
        success: true,
        data: { list: flows, total, page, pageSize },
    });
});
exports.default = router;
