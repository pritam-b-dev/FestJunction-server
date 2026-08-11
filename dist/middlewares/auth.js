"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = exports.authenticate = void 0;
const jwt_1 = require("../lib/jwt");
const errorHandler_js_1 = require("./errorHandler.js");
const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new errorHandler_js_1.AppError(401, "Unauthorized access: Missing or invalid token");
        }
        const token = authHeader.split(" ")[1];
        const decoded = (0, jwt_1.verifyToken)(token);
        if (!decoded || !decoded.id || !decoded.role) {
            throw new errorHandler_js_1.AppError(401, "Unauthorized access: Invalid token payload");
        }
        req.user = {
            id: decoded.id,
            role: decoded.role,
        };
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.authenticate = authenticate;
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(new errorHandler_js_1.AppError(403, "Forbidden: You do not have permission to access this resource"));
        }
        next();
    };
};
exports.authorize = authorize;
