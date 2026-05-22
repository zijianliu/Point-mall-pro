"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const express_validator_1 = require("express-validator");
const prisma_1 = __importDefault(require("../lib/prisma"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/login', [
    (0, express_validator_1.body)('username').notEmpty().withMessage('用户名不能为空'),
    (0, express_validator_1.body)('password').notEmpty().withMessage('密码不能为空'),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    const { username, password } = req.body;
    const user = await prisma_1.default.user.findUnique({ where: { username } });
    if (!user) {
        return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }
    const valid = await bcryptjs_1.default.compare(password, user.password);
    if (!valid) {
        return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }
    const token = (0, auth_1.generateToken)({
        userId: user.id,
        username: user.username,
        role: user.role,
    });
    res.json({
        success: true,
        data: {
            token,
            user: {
                id: user.id,
                username: user.username,
                name: user.name,
                role: user.role,
                phone: user.phone,
                email: user.email,
            },
        },
    });
});
router.get('/profile', auth_1.authenticateToken, async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: '未登录' });
    }
    const user = await prisma_1.default.user.findUnique({
        where: { id: req.user.userId },
        select: {
            id: true,
            username: true,
            name: true,
            role: true,
            phone: true,
            email: true,
            createdAt: true,
        },
    });
    res.json({ success: true, data: user });
});
exports.default = router;
