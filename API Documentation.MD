# API Documentation

> **Note on Event Routing:** Public read operations (`GET /api/events/:slug`) use human-readable **`slug`** path parameters. Restricted writing, editing, and deleting endpoints (Organizer/Admin actions like `PATCH /api/events/:id`) target the internal record **`id`**.

---

## 1. Auth Module (`/api/auth`)

| Method | Path                 | Auth Requirement | Request Body                                                          | Example Success Response (200/201)                                                                   | Possible Error Statuses                 |
| ------ | -------------------- | ---------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `POST` | `/api/auth/register` | Public           | `{ "name": "Jane", "email": "jane@example.com", "password": "pass" }` | `{ "success": true, "message": "Registered", "data": { "id": "u1", "email": "jane@example.com" } }`  | `400 Bad Request`<br>`409 Conflict`     |
| `POST` | `/api/auth/login`    | Public           | `{ "email": "jane@example.com", "password": "pass" }`                 | `{ "success": true, "message": "Logged in", "data": { "token": "jwt...", "user": { "id": "u1" } } }` | `400 Bad Request`<br>`401 Unauthorized` |

---

## 2. User Module (`/api/users`)

| Method  | Path                  | Auth Requirement | Request Body                                      | Example Success Response (200)                                                                                 | Possible Error Statuses                                                       |
| ------- | --------------------- | ---------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `GET`   | `/api/users/me`       | Authenticated    | None                                              | `{ "success": true, "data": { "id": "u1", "name": "Jane", "email": "jane@example.com", "role": "ATTENDEE" } }` | `401 Unauthorized`                                                            |
| `PATCH` | `/api/users/me`       | Authenticated    | `{ "name": "Jane Doe", "avatar": "https://..." }` | `{ "success": true, "message": "Profile updated", "data": { "id": "u1", "name": "Jane Doe" } }`                | `400 Bad Request`<br>`401 Unauthorized`                                       |
| `GET`   | `/api/users`          | Admin            | Query: `?page=1&limit=10`                         | `{ "success": true, "data": [{ "id": "u1" }], "meta": { "page": 1, "limit": 10, "total": 1 } }`                | `401 Unauthorized`<br>`403 Forbidden`                                         |
| `PATCH` | `/api/users/:id/role` | Admin            | `{ "role": "ORGANIZER" }`                         | `{ "success": true, "message": "Role updated", "data": { "id": "u1", "role": "ORGANIZER" } }`                  | `400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found` |

---

## 3. Category Module (`/api/categories`)

| Method   | Path                  | Auth Requirement | Request Body               | Example Success Response (200/201)                                                                             | Possible Error Statuses                                                       |
| -------- | --------------------- | ---------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `POST`   | `/api/categories`     | Admin            | `{ "name": "Music" }`      | `{ "success": true, "message": "Category created", "data": { "id": "c1", "name": "Music", "slug": "music" } }` | `400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`409 Conflict`  |
| `GET`    | `/api/categories`     | Public           | None                       | `{ "success": true, "data": [{ "id": "c1", "name": "Music", "slug": "music" }] }`                              | None                                                                          |
| `PATCH`  | `/api/categories/:id` | Admin            | `{ "name": "Live Music" }` | `{ "success": true, "message": "Category updated", "data": { "id": "c1", "name": "Live Music" } }`             | `400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found` |
| `DELETE` | `/api/categories/:id` | Admin            | None                       | `{ "success": true, "message": "Category deleted", "data": { "id": "c1" } }`                                   | `401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found`                      |

---

## 4. Event Module (`/api/events`)

| Method   | Path                     | Auth Requirement | Request Body                                                                                                      | Example Success Response (200/201)                                                                | Possible Error Statuses                                                       |
| -------- | ------------------------ | ---------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `POST`   | `/api/events`            | Organizer, Admin | `{ "title": "Rock Fest", "categoryId": "c1", "capacity": 100, "price": 50, "startDate": "2026-09-01T18:00:00Z" }` | `{ "success": true, "data": { "id": "e1", "slug": "rock-fest", "status": "DRAFT" } }`             | `400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`                    |
| `GET`    | `/api/events`            | Public           | Query: `?search=&category=&page=1`                                                                                | `{ "success": true, "data": [{ "id": "e1", "title": "Rock Fest" }], "meta": { "total": 1 } }`     | `400 Bad Request`                                                             |
| `GET`    | `/api/events/my-events`  | Organizer        | Query: `?page=1&limit=10`                                                                                         | `{ "success": true, "data": [{ "id": "e1", "organizerId": "u1" }] }`                              | `401 Unauthorized`<br>`403 Forbidden`                                         |
| `GET`    | `/api/events/:slug`      | Public           | Path param: **`slug`**                                                                                            | `{ "success": true, "data": { "id": "e1", "slug": "rock-fest", "title": "Rock Fest" } }`          | `404 Not Found`                                                               |
| `PATCH`  | `/api/events/:id`        | Owner, Admin     | Path param: **`id`**<br>`{ "title": "Rock Fest 2026" }`                                                           | `{ "success": true, "message": "Event updated", "data": { "id": "e1" } }`                         | `400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found` |
| `PATCH`  | `/api/events/:id/status` | Owner, Admin     | Path param: **`id`**<br>`{ "status": "PUBLISHED" }`                                                               | `{ "success": true, "message": "Status updated", "data": { "id": "e1", "status": "PUBLISHED" } }` | `400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found` |
| `DELETE` | `/api/events/:id`        | Owner, Admin     | Path param: **`id`**                                                                                              | `{ "success": true, "message": "Event deleted", "data": { "id": "e1" } }`                         | `401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found`                      |

---

## 5. Booking Module (`/api/bookings`)

| Method   | Path                       | Auth Requirement | Request Body                      | Example Success Response (200/201)                                                                | Possible Error Statuses                                                       |
| -------- | -------------------------- | ---------------- | --------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `POST`   | `/api/bookings`            | Authenticated    | `{ "eventId": "e1", "seats": 2 }` | `{ "success": true, "data": { "id": "b1", "status": "PENDING", "totalPrice": 100 } }`             | `400 Bad Request`<br>`401 Unauthorized`<br>`404 Not Found`                    |
| `GET`    | `/api/bookings/my`         | Authenticated    | Query: `?page=1&limit=10`         | `{ "success": true, "data": [{ "id": "b1", "hasReview": false }] }`                               | `401 Unauthorized`                                                            |
| `GET`    | `/api/bookings/organizer`  | Organizer, Admin | Query: `?page=1&limit=10`         | `{ "success": true, "data": [{ "id": "b1", "user": { "name": "Jane" } }] }`                       | `401 Unauthorized`<br>`403 Forbidden`                                         |
| `GET`    | `/api/bookings`            | Admin            | Query: `?page=1&limit=10`         | `{ "success": true, "data": [{ "id": "b1" }] }`                                                   | `401 Unauthorized`<br>`403 Forbidden`                                         |
| `PATCH`  | `/api/bookings/:id/status` | Authenticated    | `{ "status": "CONFIRMED" }`       | `{ "success": true, "message": "Status updated", "data": { "id": "b1", "status": "CONFIRMED" } }` | `400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found` |
| `DELETE` | `/api/bookings/:id`        | Owner, Admin     | None                              | `{ "success": true, "message": "Booking soft-deleted" }`                                          | `401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found`                      |

---

## 6. Review Module (`/api/reviews`)

| Method   | Path               | Auth Requirement | Request Body                                                  | Example Success Response (200/201)                                                | Possible Error Statuses                                                       |
| -------- | ------------------ | ---------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `POST`   | `/api/reviews`     | Authenticated    | `{ "eventId": "e1", "rating": 5, "comment": "Great event!" }` | `{ "success": true, "data": { "id": "r1", "rating": 5 } }`                        | `400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`409 Conflict`  |
| `GET`    | `/api/reviews`     | Public           | Query: `?eventId=e1&page=1`                                   | `{ "success": true, "data": [{ "id": "r1" }], "meta": { "averageRating": 4.8 } }` | `400 Bad Request`                                                             |
| `PATCH`  | `/api/reviews/:id` | Author           | `{ "rating": 4, "comment": "Updated comment" }`               | `{ "success": true, "data": { "id": "r1", "rating": 4 } }`                        | `400 Bad Request`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found` |
| `DELETE` | `/api/reviews/:id` | Author, Admin    | None                                                          | `{ "success": true, "message": "Review deleted" }`                                | `401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found`                      |
