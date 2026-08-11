"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = void 0;
const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        message: `API Route Not Found: [${req.method}] ${req.originalUrl}`,
        data: null,
    });
};
exports.notFound = notFound;
