"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const auth_1 = __importDefault(require("./routes/auth"));
const pointsProducts_1 = __importDefault(require("./routes/pointsProducts"));
const pointsAccounts_1 = __importDefault(require("./routes/pointsAccounts"));
const exchangeOrders_1 = __importDefault(require("./routes/exchangeOrders"));
const error_1 = require("./middleware/error");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: '积分商城API 运行正常' });
});
app.use('/api/auth', auth_1.default);
app.use('/api/points-products', pointsProducts_1.default);
app.use('/api/points-accounts', pointsAccounts_1.default);
app.use('/api/exchange-orders', exchangeOrders_1.default);
app.use(error_1.notFoundHandler);
app.use(error_1.errorHandler);
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`服务器运行在 http://localhost:${PORT}`);
    });
}
exports.default = app;
