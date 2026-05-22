"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderStatus = exports.PointsFlowType = exports.PointsProductStatus = exports.Role = void 0;
var Role;
(function (Role) {
    Role["ADMIN"] = "ADMIN";
    Role["MEMBER"] = "MEMBER";
})(Role || (exports.Role = Role = {}));
var PointsProductStatus;
(function (PointsProductStatus) {
    PointsProductStatus["DRAFT"] = "DRAFT";
    PointsProductStatus["PUBLISHED"] = "PUBLISHED";
    PointsProductStatus["UNPUBLISHED"] = "UNPUBLISHED";
})(PointsProductStatus || (exports.PointsProductStatus = PointsProductStatus = {}));
var PointsFlowType;
(function (PointsFlowType) {
    PointsFlowType["EARN"] = "EARN";
    PointsFlowType["CONSUME"] = "CONSUME";
    PointsFlowType["REFUND"] = "REFUND";
})(PointsFlowType || (exports.PointsFlowType = PointsFlowType = {}));
var OrderStatus;
(function (OrderStatus) {
    OrderStatus["PENDING_SHIPMENT"] = "PENDING_SHIPMENT";
    OrderStatus["SHIPPED"] = "SHIPPED";
    OrderStatus["COMPLETED"] = "COMPLETED";
    OrderStatus["CANCELLED"] = "CANCELLED";
})(OrderStatus || (exports.OrderStatus = OrderStatus = {}));
