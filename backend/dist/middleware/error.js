"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
exports.notFoundHandler = notFoundHandler;
function errorHandler(err, req, res, next) {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: err.message || '服务器内部错误'
    });
}
function notFoundHandler(req, res, next) {
    res.status(404).json({
        success: false,
        message: '接口不存在'
    });
}
