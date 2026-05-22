"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
exports.prisma = prisma;
beforeAll(async () => {
    await prisma.$connect();
});
afterAll(async () => {
    await prisma.$disconnect();
});
beforeEach(async () => {
    await prisma.exchangeOrder.deleteMany();
    await prisma.pointsFlow.deleteMany();
    await prisma.pointsAccount.deleteMany();
    await prisma.pointsProduct.deleteMany();
    await prisma.user.deleteMany();
    const hashedPassword = await bcryptjs_1.default.hash('123456', 10);
    await prisma.user.createMany({
        data: [
            { username: 'admin', password: hashedPassword, name: '管理员', role: 'ADMIN' },
            { username: 'member1', password: hashedPassword, name: '会员1', role: 'MEMBER' },
            { username: 'member2', password: hashedPassword, name: '会员2', role: 'MEMBER' },
        ],
    });
    const member1 = await prisma.user.findUnique({ where: { username: 'member1' } });
    const member2 = await prisma.user.findUnique({ where: { username: 'member2' } });
    if (member1) {
        await prisma.pointsAccount.create({
            data: { userId: member1.id, balance: 5000, totalEarned: 5000, totalConsumed: 0 },
        });
    }
    if (member2) {
        await prisma.pointsAccount.create({
            data: { userId: member2.id, balance: 3000, totalEarned: 3000, totalConsumed: 0 },
        });
    }
});
