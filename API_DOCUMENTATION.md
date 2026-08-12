# FestJunction — API Documentation

Base URL: `http://localhost:5000/api` (or your deployed URL + `/api`)
Health check (no `/api` prefix): `GET /` → `{ "success": true, "message": "FestJunction API is running" }`

**Every response** is shaped:

```json
{
  "success": true,
  "message": "...",
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 42 }
}
```

`meta` only appears on paginated list endpoints. On errors: `{ "success": false, "message": "...", "data": null }`.

**Auth header** (all protected routes): `Authorization: Bearer <token>`

**Common status codes:** `400` validation / bad request · `401` missing/invalid token · `403` forbidden (role or ownership) · `404` not found · `409` conflict (duplicate) · `500` server error

---

## 1. Auth — `/api/auth`

| Method | Endpoint    | Auth   | Body                    |
| ------ | ----------- | ------ | ----------------------- |
| POST   | `/register` | —      | `name, email, password` |
| POST   | `/login`    | —      | `email, password`       |
| GET    | `/me`       | Bearer | —                       |

**POST /register** — creates an account with role `ATTENDEE`.
Body: `{ "name": "min 2 chars", "email": "valid email", "password": "min 6 chars" }`
**201:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "name": "...",
      "email": "...",
      "role": "ATTENDEE",
      "phone": null,
      "avatar": null,
      "isDeleted": false,
      "createdAt": "...",
      "updatedAt": "..."
    },
    "token": "jwt..."
  }
}
```

Errors: `400` validation failed / email already registered

**POST /login**
Body: `{ "email": "...", "password": "..." }`
**200:** same shape as register (`{ user, token }`).
Errors: `400` validation, `401` invalid email or password

**GET /me** — returns the logged-in user's own profile (password excluded).
**200:** `data: { user fields... }` · Errors: `401` missing/invalid token, `404`

---

## 2. Users — `/api/users` (all require login; all except PATCH require ADMIN)

| Method | Endpoint | Auth          | Body                          |
| ------ | -------- | ------------- | ----------------------------- |
| POST   | `/`      | Admin         | `name, email, password, role` |
| GET    | `/`      | Admin         | — (`?page&limit`)             |
| GET    | `/:id`   | Admin         | —                             |
| PATCH  | `/:id`   | Self or Admin | `name?, phone?, avatar?`      |
| DELETE | `/:id`   | Admin         | — (soft delete)               |

**POST /users** — admin directly creates an account with any role.
Body: `{ "name": "...", "email": "...", "password": "min 6", "role": "ATTENDEE|ORGANIZER|ADMIN" }`
**201:** `data: { id, name, email, role, phone, avatar, isDeleted, createdAt, updatedAt }` (no password)
Errors: `400` validation / duplicate email, `403` not admin

**GET /users** — **200:** `data: [user...]`, `meta: { page, limit, total }`

**GET /users/:id** — **200:** `data: user` · Errors: `404`

**PATCH /users/:id** — a user can only update their own record unless the caller is admin.
Body: `{ "name"?: "...", "phone"?: "...", "avatar"?: "..." }`
**200:** `data: user` · Errors: `403` (editing someone else's account without admin), `404`

**DELETE /users/:id** — **200:** `data: user` (with `isDeleted: true`) · Errors: `403`, `404`

---

## 3. Categories — `/api/categories`

| Method | Endpoint | Auth   | Body                              |
| ------ | -------- | ------ | --------------------------------- |
| POST   | `/`      | Admin  | `name, description?, coverImage?` |
| GET    | `/`      | Public | — (returns all, no pagination)    |
| GET    | `/:id`   | Public | —                                 |
| PATCH  | `/:id`   | Admin  | any field, all optional           |
| DELETE | `/:id`   | Admin  | — (soft delete)                   |

**POST /categories** — `slug` is auto-generated from `name`.
Body: `{ "name": "min 2 chars", "description"?: "...", "coverImage"?: "valid url" }`
**201:** `data: { id, name, slug, description, coverImage, isDeleted, createdAt, updatedAt }`
Errors: `400` name/slug already exists

**GET /categories** — **200:** `data: [category...]` (ordered by name, no `meta` — this list is not paginated).

**GET /categories/:id** — **200:** `data: category` · Errors: `404`

**PATCH /categories/:id** — renaming regenerates the slug. **200:** `data: category` · Errors: `404`

**DELETE /categories/:id** — **200:** `data: category` · Errors: `404`

---

## 4. Events — `/api/events`

Public reads use the event's **slug**; owner/admin writes use its **id**. `GET /events/my` must be called before you'd ever hit `/:slug` with a literal value — it's a separate, fixed path.

| Method | Endpoint | Auth            | Body / Query                                                                               |
| ------ | -------- | --------------- | ------------------------------------------------------------------------------------------ |
| POST   | `/`      | Organizer/Admin | `title, description, images[], location, price, capacity, startDate, endDate?, categoryId` |
| GET    | `/`      | Public          | `?category, search, minPrice, maxPrice, page, limit` — PUBLISHED only                      |
| GET    | `/my`    | Organizer/Admin | `?page, limit` — own events, **all** statuses                                              |
| GET    | `/:slug` | Public          | — PUBLISHED only                                                                           |
| PATCH  | `/:id`   | Owner or Admin  | any create field, all optional, plus `status`                                              |
| DELETE | `/:id`   | Owner or Admin  | — (soft delete)                                                                            |

**POST /events** — starts as `status: "DRAFT"`.
Body: `{ "title": "...", "description": "min 5 chars", "images": ["url", ...] (min 1), "location": "...", "price": 0, "capacity": 1, "startDate": "ISO date", "endDate"?: "ISO date", "categoryId": "..." }`
**201:**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": "...",
    "title": "...",
    "slug": "...",
    "status": "DRAFT",
    "price": 0,
    "capacity": 50,
    "category": { "id": "...", "name": "...", "slug": "..." },
    "organizer": { "id": "...", "name": "...", "avatar": null },
    "availableSeats": 50,
    "...": "rest of event fields"
  }
}
```

Errors: `400` validation, `404` category not found

**GET /events** — **200:** `data: [event...]` (each includes `category: {name}`, `organizer: {name}`, computed `availableSeats`), `meta: { page, limit, total }`

**GET /events/my** — same shape as above but includes DRAFT/CANCELLED/COMPLETED too, restricted to the caller's own events.

**GET /events/:slug** — **200:** `data` includes full `category`/`organizer` objects plus computed `availableSeats` **and** `averageRating` (from reviews). Errors: `404` (also 404 if the event exists but isn't PUBLISHED)

**PATCH /events/:id** — editing `title` regenerates the slug. **200:** `data: event` · Errors: `403` (not the organizer/not admin), `404`

**DELETE /events/:id** — **200:** `data: event` · Errors: `403`, `404`

---

## 5. Bookings — `/api/bookings`

| Method | Endpoint      | Auth                       | Body / Query                  |
| ------ | ------------- | -------------------------- | ----------------------------- |
| POST   | `/`           | Any logged-in user         | `eventId, seats?` (default 1) |
| GET    | `/my`         | Any logged-in user         | `?page, limit`                |
| GET    | `/organizer`  | Organizer/Admin            | `?page, limit`                |
| GET    | `/`           | Admin                      | `?page, limit`                |
| PATCH  | `/:id/status` | see below                  | `status`                      |
| DELETE | `/:id`        | Owner, organizer, or admin | —                             |

**POST /bookings** — validates the event is PUBLISHED and has enough remaining seats (sum of CONFIRMED bookings vs. capacity).
Body: `{ "eventId": "...", "seats"?: 1 }`
**201:** `data: { id, seats, totalPrice, status: "PENDING", userId, eventId, event: { id, title, slug, startDate }, ... }`
Errors: `400` not enough seats / validation, `404` event not found or not published

**GET /bookings/my** — **200:** `data: [booking...]`, each with `event: { id, title, slug, startDate, images }` **and a computed `hasReview: boolean`** (true if you've already reviewed that event). `meta: { page, limit, total }`

**GET /bookings/organizer** — bookings across all events the caller organizes, each with `user: {id,name,email,phone}` and `event: {id,title,slug,startDate}`. `meta` included.

**GET /bookings** (admin) — all bookings platform-wide, `user: {id,name,email}` + `event: {id,title,slug}`. `meta` included.

**PATCH /bookings/:id/status** — valid transitions:

- Organizer of the event, or admin: `PENDING→CONFIRMED`, `CONFIRMED→COMPLETED`, `PENDING|CONFIRMED→CANCELLED`
- The booking's own user: `PENDING|CONFIRMED→CANCELLED` only
  Body: `{ "status": "CONFIRMED" | "COMPLETED" | "CANCELLED" }`
  **200:** `data: booking` · Errors: `400` invalid transition, `403` not owner/organizer/admin, `404`

**DELETE /bookings/:id** — **200:** `data: booking` · Errors: `403`, `404`

---

## 6. Reviews — `/api/reviews`

| Method | Endpoint | Auth               | Body / Query                         |
| ------ | -------- | ------------------ | ------------------------------------ |
| POST   | `/`      | Any logged-in user | `eventId, rating (1-5), comment?`    |
| GET    | `/`      | Public             | `?eventId` (required), `page, limit` |
| PATCH  | `/:id`   | Author only        | `rating?, comment?`                  |
| DELETE | `/:id`   | Author or admin    | —                                    |

**POST /reviews** — only allowed if the user has a **COMPLETED** booking for that event; one review per user per event.
Body: `{ "eventId": "...", "rating": 1-5, "comment"?: "..." }`
**201:** `data: { id, rating, comment, userId, eventId, user: {id,name,avatar}, createdAt, updatedAt }`
Errors: `400` validation, `403` no completed booking for this event, `409` already reviewed this event

**GET /reviews?eventId=...** — **200:** `data: [review...]` (each with `user: {id,name,avatar}`), `meta: { page, limit, total, averageRating }`
Errors: `400` missing `eventId`

**PATCH /reviews/:id** — **200:** `data: review` · Errors: `403` not the author, `404`

**DELETE /reviews/:id** — **200:** `data: review` · Errors: `403`, `404`
