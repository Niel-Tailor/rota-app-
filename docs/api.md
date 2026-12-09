# API endpoints

All routes start with `/api`. Logged-in requests send `Authorization: Bearer <token>`.

**Who:** Public = anyone · User = any logged-in user · Admin = admins only

## Auth
| Method | URL                 | Who    | Does                                         |
|--------|---------------------|--------|----------------------------------------------|
| POST   | /auth/login         | Public | email + password → token + user              |
| GET    | /auth/me            | User   | returns the logged-in user                   |
| PATCH  | /auth/password      | User   | change own password (after temp password)    |

Logging out = the frontend deletes the token (no route needed with JWT).

## Users
| Method | URL          | Who   | Does                                              |
|--------|--------------|-------|---------------------------------------------------|
| GET    | /users       | User  | list active staff (id, name, role) for the rota; admins also get email + inactive staff |
| POST   | /users       | Admin | add staff (name, email, role, temp password)      |
| PATCH  | /users/:id   | Admin | edit name/role, or set active: false to deactivate |

## Shifts
| Method | URL                          | Who   | Does                                          |
|--------|------------------------------|-------|-----------------------------------------------|
| GET    | /shifts?week=2026-12-14      | User  | all shifts in that week (week starts Monday)  |
| GET    | /shifts/mine                 | User  | my upcoming shifts                            |
| POST   | /shifts                      | Admin | create shift (userId, start, end, notes)      |
| PATCH  | /shifts/:id                  | Admin | edit shift                                    |
| DELETE | /shifts/:id                  | Admin | delete shift                                  |

## Time off
| Method | URL                               | Who   | Does                                              |
|--------|-----------------------------------|-------|---------------------------------------------------|
| GET    | /time-off/mine                    | User  | my requests, newest first                         |
| POST   | /time-off                         | User  | request time off (startDate, endDate, reason)     |
| DELETE | /time-off/:id                     | User  | cancel my own request — PENDING only              |
| GET    | /time-off/approved?week=2026-12-14| User  | approved time off that week, to show "Off" on the rota (name + dates only, no reason) |
| GET    | /time-off?status=PENDING          | Admin | all requests, filter by status                    |
| PATCH  | /time-off/:id/review              | Admin | { status: APPROVED or REJECTED } — PENDING only, not your own |

## Error responses
| Code | Meaning                                       |
|------|-----------------------------------------------|
| 400  | invalid data (e.g. end before start)          |
| 401  | not logged in / bad token / wrong password    |
| 403  | logged in but not allowed (e.g. employee on admin route, admin reviewing own request) |
| 404  | doesn't exist                                 |
| 409  | conflict (e.g. overlapping shift, email already used) |

All errors return JSON: `{ "error": "message" }`