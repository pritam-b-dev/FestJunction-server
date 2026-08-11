import { Request, Response } from "express";
import { catchAsync } from "../../lib/catchAsync";
import { sendResponse } from "../../lib/sendResponse";
import { eventService } from "./event.service";

const createEvent = catchAsync(async (req: Request, res: Response) => {
  const organizerId = req.user!.id;
  const result = await eventService.createEvent(req.body, organizerId);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
});

const getAllEvents = catchAsync(async (req: Request, res: Response) => {
  const query = {
    category: req.query.category as string | undefined,
    search: req.query.search as string | undefined,
    minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
    maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  };

  const result = await eventService.getAllEvents(query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

const getMyEvents = catchAsync(async (req: Request, res: Response) => {
  const organizerId = req.user!.id;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await eventService.getMyEvents(organizerId, page, limit);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "My events retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

const getEventBySlug = catchAsync(async (req: Request, res: Response) => {
  const slug = req.params.slug as string;
  const result = await eventService.getEventBySlug(slug);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: result,
  });
});

const updateEvent = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const userId = req.user!.id;
  const role = req.user!.role;

  const result = await eventService.updateEvent(id, req.body, userId, role);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: result,
  });
});

const softDeleteEvent = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const userId = req.user!.id;
  const role = req.user!.role;

  const result = await eventService.softDeleteEvent(id, userId, role);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event soft-deleted successfully",
    data: result,
  });
});

export const eventController = {
  createEvent,
  getAllEvents,
  getMyEvents,
  getEventBySlug,
  updateEvent,
  softDeleteEvent,
};
