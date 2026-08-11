"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventService = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = require("../../lib/prisma");
const errorHandler_1 = require("../../middlewares/errorHandler");
const generateSlug = (title) => {
    const baseSlug = title
        .toLowerCase()
        .trim()
        .replace(/[\s\W_]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return `${baseSlug}-${Date.now().toString(36)}`;
};
const userSelectOrganizer = {
    id: true,
    name: true,
    avatar: true,
};
/*
  EXPLANATION: availableSeats aggregate query logic
  To compute availableSeats without N+1 queries, we fetch all target event IDs first,
  then perform a single Prisma `groupBy` aggregation over the `Booking` model filtering
  for status="CONFIRMED" and isDeleted=false. Summing the `seats` column per `eventId`
  gives total confirmed bookings, which we subtract from each event's `capacity`.
*/
const calculateAvailableSeatsMap = async (eventIds) => {
    if (eventIds.length === 0)
        return {};
    const bookingAggregations = await prisma_1.prisma.booking.groupBy({
        by: ["eventId"],
        where: {
            eventId: { in: eventIds },
            status: "CONFIRMED",
            isDeleted: false,
        },
        _sum: {
            seats: true,
        },
    });
    const seatsBookedMap = {};
    bookingAggregations.forEach((agg) => {
        seatsBookedMap[agg.eventId] = agg._sum.seats || 0;
    });
    return seatsBookedMap;
};
const createEvent = async (payload, organizerId) => {
    const categoryExists = await prisma_1.prisma.category.findFirst({
        where: { id: payload.categoryId, isDeleted: false },
    });
    if (!categoryExists) {
        throw new errorHandler_1.AppError(404, "Category not found");
    }
    const slug = generateSlug(payload.title);
    const newEvent = await prisma_1.prisma.event.create({
        data: {
            title: payload.title,
            slug,
            description: payload.description,
            images: payload.images,
            location: payload.location,
            price: payload.price,
            capacity: payload.capacity,
            startDate: new Date(payload.startDate),
            endDate: payload.endDate ? new Date(payload.endDate) : null,
            status: client_1.EventStatus.DRAFT,
            categoryId: payload.categoryId,
            organizerId,
        },
        include: {
            category: { select: { id: true, name: true, slug: true } },
            organizer: { select: userSelectOrganizer },
        },
    });
    return {
        ...newEvent,
        availableSeats: newEvent.capacity,
    };
};
const getAllEvents = async (query) => {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;
    const whereConditions = {
        isDeleted: false,
        status: client_1.EventStatus.PUBLISHED,
    };
    if (query.category) {
        whereConditions.categoryId = query.category;
    }
    if (query.search) {
        whereConditions.title = {
            contains: query.search,
            mode: "insensitive",
        };
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
        whereConditions.price = {};
        if (query.minPrice !== undefined) {
            whereConditions.price.gte = query.minPrice;
        }
        if (query.maxPrice !== undefined) {
            whereConditions.price.lte = query.maxPrice;
        }
    }
    const [events, total] = await Promise.all([
        prisma_1.prisma.event.findMany({
            where: whereConditions,
            include: {
                category: { select: { name: true } },
                organizer: { select: { name: true } },
            },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        prisma_1.prisma.event.count({ where: whereConditions }),
    ]);
    const eventIds = events.map((event) => event.id);
    const seatsBookedMap = await calculateAvailableSeatsMap(eventIds);
    const formattedEvents = events.map((event) => {
        const bookedSeats = seatsBookedMap[event.id] || 0;
        return {
            ...event,
            availableSeats: Math.max(0, event.capacity - bookedSeats),
        };
    });
    return {
        data: formattedEvents,
        meta: {
            page,
            limit,
            total,
        },
    };
};
const getMyEvents = async (organizerId, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const whereConditions = {
        organizerId,
        isDeleted: false,
    };
    const [events, total] = await Promise.all([
        prisma_1.prisma.event.findMany({
            where: whereConditions,
            include: {
                category: { select: { name: true } },
                organizer: { select: { name: true } },
            },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        prisma_1.prisma.event.count({ where: whereConditions }),
    ]);
    const eventIds = events.map((event) => event.id);
    const seatsBookedMap = await calculateAvailableSeatsMap(eventIds);
    const formattedEvents = events.map((event) => {
        const bookedSeats = seatsBookedMap[event.id] || 0;
        return {
            ...event,
            availableSeats: Math.max(0, event.capacity - bookedSeats),
        };
    });
    return {
        data: formattedEvents,
        meta: {
            page,
            limit,
            total,
        },
    };
};
const getEventBySlug = async (slug) => {
    const event = await prisma_1.prisma.event.findFirst({
        where: {
            slug,
            status: client_1.EventStatus.PUBLISHED,
            isDeleted: false,
        },
        include: {
            category: { select: { id: true, name: true, slug: true } },
            organizer: { select: userSelectOrganizer },
        },
    });
    if (!event) {
        throw new errorHandler_1.AppError(404, "Event not found");
    }
    const [bookingAggregate, reviewAggregate] = await Promise.all([
        prisma_1.prisma.booking.aggregate({
            where: {
                eventId: event.id,
                status: "CONFIRMED",
                isDeleted: false,
            },
            _sum: {
                seats: true,
            },
        }),
        prisma_1.prisma.review.aggregate({
            where: {
                eventId: event.id,
                isDeleted: false,
            },
            _avg: {
                rating: true,
            },
        }),
    ]);
    const bookedSeats = bookingAggregate._sum.seats || 0;
    const availableSeats = Math.max(0, event.capacity - bookedSeats);
    const averageRating = reviewAggregate._avg.rating
        ? Number(reviewAggregate._avg.rating.toFixed(1))
        : 0;
    return {
        ...event,
        availableSeats,
        averageRating,
    };
};
const updateEvent = async (id, payload, userId, role) => {
    const event = await prisma_1.prisma.event.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!event) {
        throw new errorHandler_1.AppError(404, "Event not found");
    }
    if (event.organizerId !== userId && role !== "ADMIN") {
        throw new errorHandler_1.AppError(403, "Forbidden: You do not have permission to update this event");
    }
    const updateData = { ...payload };
    if (payload.startDate) {
        updateData.startDate = new Date(payload.startDate);
    }
    if (payload.endDate) {
        updateData.endDate = new Date(payload.endDate);
    }
    if (payload.title) {
        updateData.slug = generateSlug(payload.title);
    }
    const updatedEvent = await prisma_1.prisma.event.update({
        where: { id },
        data: updateData,
        include: {
            category: { select: { id: true, name: true, slug: true } },
            organizer: { select: userSelectOrganizer },
        },
    });
    return updatedEvent;
};
const softDeleteEvent = async (id, userId, role) => {
    const event = await prisma_1.prisma.event.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });
    if (!event) {
        throw new errorHandler_1.AppError(404, "Event not found");
    }
    if (event.organizerId !== userId && role !== "ADMIN") {
        throw new errorHandler_1.AppError(403, "Forbidden: You do not have permission to delete this event");
    }
    const deletedEvent = await prisma_1.prisma.event.update({
        where: { id },
        data: { isDeleted: true },
    });
    return deletedEvent;
};
exports.eventService = {
    createEvent,
    getAllEvents,
    getMyEvents,
    getEventBySlug,
    updateEvent,
    softDeleteEvent,
};
