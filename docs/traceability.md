# Traceability

Use case, requirement, screen, route and code. The column Test says which acceptance case of docs/acceptance.md covers it; an automated test exists only where "(auto)" is written.

| Use case | Requirement | Screen | Route | Server code | Test |
|---|---|---|---|---|---|
| UC-01 Register | FR-AU-01 | Register | POST /api/auth/register | auth.service.js | AT-01, AT-02 (auto) |
| UC-02 Log in and out | FR-AU-02, FR-AU-03, A-18 | Log in | POST /api/auth/login, /refresh, /logout | auth.service.js | AT-03 to AT-06 (auto) |
| UC-03 Reset password | FR-AU-04 | Forgot password, Reset password | POST /api/auth/forgot-password, /reset-password | password.service.js | AT-07 (auto) |
| UC-04 My account | FR-AU-05, FR-NT-01 | My account, Notifications | /api/auth/me, /api/notifications | password.service.js, notifications.service.js | AT-08 (auto) |
| UC-12 Send a sell request | FR-CU-11 | Sell your car | POST /api/sell-requests | sellRequests.service.js | AT-10, AT-11 |
| UC-13 Track requests | FR-CU-12 | My requests | GET /api/sell-requests/mine | sellRequests.service.js | AT-38 |
| UC-23 Review a sell request | FR-BM-01, FR-AU-07 | Sell requests | POST /api/sell-requests/:id/accept, /reject | sellRequests.service.js | AT-12 to AT-14 |
| UC-14 Record an arrival | FR-SS-01, FR-AC-01, FR-AC-05 | Arrival form | POST /api/vehicles/arrivals | vehicles.service.js | AT-15, AT-16, AT-40 |
| UC-15 Inspect a car | FR-IN-01 to FR-IN-06 | Inspections, Inspection form | /api/inspections | inspections.service.js, inspectionDraft.service.js | AT-17 to AT-20 |
| UC-24 Review an inspection | FR-BM-02, FR-IN-08 | Review panel | POST /api/inspections/:id/approve, /return, /reject | inspectionReview.service.js | AT-21, AT-30 |
| UC-25 Terms and price | FR-BM-03, FR-AC-04 | Review panel | POST /api/inspections/:id/approve | inspectionReview.service.js | AT-22 |
| UC-18 Manage a listing | FR-SS-03, FR-SS-04 | Cars, Car (staff) | PATCH, DELETE /api/vehicles/:id, POST /photos | vehicleListing.service.js | AT-23, AT-28 |
| UC-19 Vehicle history | FR-AC-03 | Car (staff) | GET /api/vehicles/:id/history | vehicleListing.service.js | AT-29 |
| UC-27 Repairs | FR-AC-06, FR-AC-07 | Repairs | /api/vehicles/:id/repairs | repairs.service.js | AT-31 to AT-34 |
| UC-05 Browse cars | FR-CU-01 to FR-CU-04 | Home, Cars, Car page | GET /api/vehicles, /:id | publicCars.service.js | AT-24 to AT-26 |
| UC-06, UC-16 Inspection report | FR-CU-05, FR-IN-07 | Car page | GET /api/vehicles/:id/inspection-report | publicCars.service.js | AT-27 |
| UC-28 Inventory and ageing | FR-BM-06, FR-IV-01, FR-IV-05 | Cars, Inventory | GET /api/vehicles/manage, /stock | stock.service.js | AT-35 to AT-37 |
| UC-34 Branches | seed data only | Branch lists | GET /api/branches | branches.repository.js | |
| UC-39 Scheduled jobs | FR-NT-04 | | npm run job:expire, hourly timer | jobs/expireOverdue.js | AT-38, AT-39 |

## Not fully built (say so in the viva)

- FR-CU-02: make, model, year, price and fuel. The other filters come later (slice S7).
- FR-NT-01: no unread count and no "mark all as read" (slice S2 left them out; question for the supervisor).
- FR-AC-08: only the total of the repair costs.
- NFR-TS-01: there are no automated tests after S2 (Umer's decision).
