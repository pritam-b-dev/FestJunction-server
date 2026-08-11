"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventController = void 0;
const catchAsync_1 = require("../../lib/catchAsync");
const sendResponse_1 = require("../../lib/sendResponse");
const event_service_1 = require("./event.service");
const createEvent = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const organizerId = req.user.id;
    const result = await event_service_1.eventService.createEvent(req.body, organizerId);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 201,
        success: true,
        message: "Event created successfully",
        data: result,
    });
});
const getAllEvents = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const query = {
        category: req.query.category,
        search: req.query.search,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
    };
    const result = await event_service_1.eventService.getAllEvents(query);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Events retrieved successfully",
        data: result.data,
        meta: result.meta,
    });
});
const getMyEvents = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const organizerId = req.user.id;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = await event_service_1.eventService.getMyEvents(organizerId, page, limit);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "My events retrieved successfully",
        data: result.data,
        meta: result.meta,
    });
});
const getEventBySlug = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const slug = req.params.slug;
    const result = await event_service_1.eventService.getEventBySlug(slug);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Event retrieved successfully",
        data: result,
    });
});
const updateEvent = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const userId = req.user.id;
    const role = req.user.role;
    const result = await event_service_1.eventService.updateEvent(id, req.body, userId, role);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Event updated successfully",
        data: result,
    });
});
const softDeleteEvent = (0, catchAsync_1.catchAsync)(async (req, res) => {
    const id = req.params.id;
    const userId = req.user.id;
    const role = req.user.role;
    const result = await event_service_1.eventService.softDeleteEvent(id, userId, role);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: "Event soft-deleted successfully",
        data: result,
    });
});
exports.eventController = {
    createEvent,
    getAllEvents,
    getMyEvents,
    getEventBySlug,
    updateEvent,
    softDeleteEvent,
};
