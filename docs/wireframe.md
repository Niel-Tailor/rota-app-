# Wireframes

## Roles
- **Admin**: manages the rota, staff and time-off approvals (can also see everything employees see)
- **Employee**: views the rota and their own shifts, requests time off

## Navigation
- **Employee**: Rota · My shifts · Time off · Log out
- **Admin**: Rota · Manage shifts · Staff · Approvals · Log out

---

## 1. Login — `/login` (everyone)
Shows: email and password fields, login button, error message if wrong
Actions: log in → goes to Rota page

```
+---------------------------+
|        Rota App           |
|  Email:    [__________]   |
|  Password: [__________]   |
|        [ Log in ]         |
|  (error message here)     |
+---------------------------+
```

## 2. Rota (week view) — `/` (everyone logged in)
Shows: one week of shifts for the whole team. Staff down the side, days across.
Each cell shows shift times (e.g. 07:00–15:00). "Off" shows if time off is approved.
Actions: previous / next week, jump to "this week"

```
+-------------------------------------------------------------+
| [< Prev]     Week of 14 Dec 2026      [Next >] [This week]  |
+----------+-------+-------+-------+-------+-------+----+-----+
|          | Mon   | Tue   | Wed   | Thu   | Fri   |Sat |Sun  |
| Priya     | 7-15  |  -    | 7-15  | Off   |  -    |... |    |
| Sam      |  -    | 15-22 | 15-22 |  -    | 7-15  |... |     |
| ...      |       |       |       |       |       |    |     |
+----------+-------+-------+-------+-------+-------+----+-----+
```
On mobile: switch to a list by day (Mon: Priya 7-15, Sam -, ...)

## 3. My shifts — `/my-shifts` (employee)
Shows: my upcoming shifts as a list (date, start–end, position, notes)
Actions: none (read-only)

```
+-----------------------------------+
| My upcoming shifts                |
| Mon 14 Dec   07:00–15:00  Pool    |
| Wed 16 Dec   07:00–15:00  Pool    |
| Sat 19 Dec   12:00–20:00  Gym     |
+-----------------------------------+
```

## 4. Time off — `/time-off` (employee)
Shows: a request form + a list of my requests with their status
Actions: submit request, cancel a request that's still Pending

```
+-------------------------------------------+
| Request time off                          |
| From: [date]   To: [date]                 |
| Reason: [____________________]            |
| [ Submit request ]                        |
|-------------------------------------------|
| My requests                               |
| 20–22 Dec  Family visit   PENDING [Cancel]|
| 3 Jan      Appointment    APPROVED        |
+-------------------------------------------+
```

## 5. Admin: manage shifts — `/admin/shifts` (admin)
Shows: same week grid as Rota, but cells are clickable. A form opens to create/edit a shift.
Actions: add shift, edit shift, delete shift. Shows an error if it overlaps another shift for that person,
and a warning if that person has approved time off.

```
+---------------------------------------------+
| [< Prev]  Week of 14 Dec 2026  [Next >]     |
| (week grid - click a cell to add/edit)      |
|---------------------------------------------|
| Shift form                                  |
| Staff:    [Priya  v]                        |
| Date:     [14/12/2026]                      |
| Start:    [07:00]   End: [15:00]            |
| Position: [Pool  v]                         |
| Notes:    [__________]                      |
| [ Save ]  [ Delete ]  [ Cancel ]            |
| (error: overlaps an existing shift)         |
+---------------------------------------------+
```

## 6. Admin: staff — `/admin/staff` (admin)
Shows: list of staff (name, email, role, active/inactive)
Actions: add staff member (name, email, role, temporary password), deactivate staff

```
+-----------------------------------------------+
| Staff                          [+ Add staff]  |
| Name    Email            Role      Status     |
| Priya  Priya@...Employee  Active [Deactivate] |
| Alex    alex@...         Admin     Active     |
+-----------------------------------------------+
```

## 7. Admin: time-off approvals — `/admin/approvals` (admin)
Shows: pending requests first, then recent approved/rejected ones
Actions: approve or reject each pending request

```
+-------------------------------------------------+
| Pending requests                                |
| Priya  20–22 Dec Family visit  [Approve][Reject]|
| Sam   2 Jan      Holiday       [Approve][Reject]|
|-------------------------------------------------|
| Recent decisions                                |
| Priya  3 Jan  APPROVED                          |
+-------------------------------------------------+
```

## 8. Not found — `*` (everyone)
Shows: "Page not found" + link back to Rota

## Data model

### User
| Field        | Type      | Notes                              |
|--------------|-----------|------------------------------------|
| id           | number    | primary key                        |
| name         | string    |                                    |
| email        | string    | unique, used to log in             |
| passwordHash | string    | never sent to the frontend         |
| role         | enum      | ADMIN or EMPLOYEE                  |
| active       | boolean   | false = deactivated, can't log in  |
| createdAt    | datetime  |                                    |

### Shift
| Field     | Type     | Notes                                  |
|-----------|----------|----------------------------------------|
| id        | number   | primary key                            |
| userId    | number   | → User (who is working)                |
| start     | datetime | full date + time                       |
| end       | datetime | must be after start                    |
| notes     | string?  | optional                               |
| createdAt | datetime |                                        |
| updatedAt | datetime |                                        |

### TimeOffRequest
| Field        | Type     | Notes                                    |
|--------------|----------|------------------------------------------|
| id           | number   | primary key                              |
| userId       | number   | → User (who is asking)                   |
| startDate    | date     |                                          |
| endDate      | date     | same as or after startDate               |
| reason       | string?  | optional                                 |
| status       | enum     | PENDING, APPROVED or REJECTED            |
| reviewedById | number?  | → User (admin who decided), empty until then |
| reviewedAt   | datetime?|                                          |
| createdAt    | datetime |                                          |

### Rules
- One User has many Shifts and many TimeOffRequests
- A person can't have two shifts that overlap
- An admin can't review their own time-off request
- Only PENDING requests can be cancelled or reviewed
- Deactivated users can't log in, but their old shifts stay on the rota history