# Traceability

One row for each requirement in docs/srds-35.md, and for those added in S10 from the real SRDS v1.3. Every file name in this table exists (checked by a script on 29 November 2026).
Short paths: features/ is apps/web/src/features, web/ is apps/web/src, modules/ is apps/api/src/modules, lib/ is apps/api/src/lib.
"no test" means no automated test. The acceptance cases (docs/acceptance-results.md) are tried by hand.

| Requirement | Use case | Screen | Route | Code | Test |
|---|---|---|---|---|---|
| FR-AU-01 | UC-01 | features/auth/RegisterPage.jsx | POST /api/auth/register | modules/auth/auth.service.js | apps/api/tests/auth.register.test.js |
| FR-AU-02 | UC-02 | features/auth/LoginPage.jsx | POST /api/auth/login | modules/auth/auth.service.js | apps/api/tests/auth.login.test.js |
| FR-AU-03 | UC-02 | web/app/AuthProvider.jsx | POST /api/auth/refresh, /logout | modules/auth/auth.service.js, lib/tokens.js | apps/api/tests/auth.refresh.test.js |
| FR-AU-04 | UC-03 | features/auth/ForgotPasswordPage.jsx, features/auth/ResetPasswordPage.jsx | POST /api/auth/forgot-password, /reset-password | modules/auth/password.service.js | apps/api/tests/auth.reset.test.js |
| FR-AU-05 | UC-04 | features/account/AccountPage.jsx | /api/auth/me, /change-password | modules/auth/password.service.js | apps/api/tests/auth.me.test.js |
| FR-AU-06 | all | web/app/guards.jsx | every protected route | apps/api/src/middleware/authenticate.js | apps/api/tests/access.test.js |
| FR-AU-07 | UC-14, UC-23, UC-24 |  | every branch route | lib/assertBranchAccess.js | apps/api/tests/access.test.js (the function only) |
| FR-AD-07 | UC-33 |  |  | apps/api/db/seeds/01_demo_data.js | no test |
| FR-CU-11 | UC-12 | features/sell/SellYourCarPage.jsx | POST /api/sell-requests | modules/sell-requests/sellRequests.service.js | no test |
| FR-CU-12 | UC-13 | features/sell/MyRequestsPage.jsx, features/sell/MyRequestPage.jsx | GET /api/sell-requests/mine, /:id | modules/sell-requests/sellRequests.service.js | no test (sell requests only: inquiries and bookings come later) |
| FR-BM-01 | UC-23, UC-39 | features/staff/SellRequestsPage.jsx | POST /api/sell-requests/:id/accept, /reject | modules/sell-requests/sellRequests.service.js, apps/api/src/jobs/expireOverdue.js | no test |
| FR-SS-01 | UC-14 | features/staff/ArrivalPage.jsx | POST /api/vehicles/arrivals | modules/vehicles/vehicles.service.js | no test |
| FR-SS-08 | UC-14, UC-15 | features/staff/SellRequestsPage.jsx, features/inspections/InspectionsPage.jsx | GET /api/sell-requests, /api/inspections | modules/inspections/inspections.service.js | no test |
| FR-AC-01 | UC-14 |  |  | apps/api/src/config/transitions.js, lib/changeStatus.js | packages/shared/tests/constants.test.js (the list only) |
| FR-AC-02 | UC-14, UC-24 |  | every status change | apps/api/src/config/transitions.js, lib/changeStatus.js | no test |
| FR-AC-03 | UC-19 | features/vehicles/VehicleHistory.jsx, features/vehicles/VehicleHistoryPage.jsx | GET /api/vehicles/:id/history | modules/vehicles/vehicleHistory.service.js, lib/changeStatus.js | no test |
| FR-AC-05 | UC-14 | features/staff/ArrivalPage.jsx | POST /api/vehicles/arrivals | apps/api/db/migrations/002_create_sell_requests_and_vehicles.js, apps/api/src/middleware/errorHandler.js | no test |
| FR-IN-01 | UC-15 | features/inspections/InspectionsPage.jsx | POST /api/inspections | modules/inspections/inspections.service.js | no test |
| FR-IN-02 | UC-15 | features/inspections/ChecklistSection.jsx | PUT /api/inspections/:id | modules/inspections/inspectionDraft.service.js, apps/api/db/seeds/02_checklist_items.js | no test |
| FR-IN-03 | UC-15 | features/inspections/NotesSection.jsx | PUT /api/inspections/:id | modules/inspections/inspectionDraft.service.js | no test |
| FR-IN-04 | UC-15 | features/inspections/NotesSection.jsx | PUT /api/inspections/:id | modules/inspections/inspectionDraft.service.js | no test |
| FR-IN-05 | UC-15 | features/inspections/PhotosSection.jsx | POST /api/inspections/:id/photos | lib/files.js, apps/api/src/middleware/uploadPhoto.js | no test |
| FR-IN-06 | UC-15 | features/inspections/InspectionForm.jsx | POST /api/inspections/:id/submit | modules/inspections/inspectionDraft.service.js | no test |
| FR-IN-07 | UC-06, UC-16 | features/inspections/InspectionReport.jsx, features/inspections/StaffReportPage.jsx | GET /api/vehicles/:id/inspection-report, GET /api/inspections/:id | modules/public-cars/publicCars.service.js | no test |
| FR-IN-08 | UC-15, UC-24 | features/inspections/InspectionPage.jsx | GET /api/inspections/:id | modules/inspections/inspections.repository.js | no test |
| FR-BM-02 | UC-24 | features/inspections/ReviewPanel.jsx, features/inspections/DecisionDialog.jsx | POST /api/inspections/:id/approve, /return, /reject | modules/inspections/inspectionReview.service.js | no test |
| FR-BM-03 | UC-25 | features/inspections/ReviewPanel.jsx | POST /api/inspections/:id/approve | packages/shared/src/vehicleSchemas.js | no test |
| FR-AC-04 | UC-25 | features/inspections/ReviewPanel.jsx | POST /api/inspections/:id/approve | modules/inspections/inspectionReview.service.js | no test |
| FR-SS-03 | UC-18 | features/vehicles/VehicleEditForm.jsx, features/vehicles/ListingPhotos.jsx | PATCH /api/vehicles/:id, /photos | modules/vehicles/vehicleListing.service.js, modules/vehicles/vehiclePhotos.service.js | no test |
| FR-SS-04 | UC-18 | features/vehicles/VehiclePage.jsx | DELETE /api/vehicles/:id | modules/vehicles/vehicleListing.service.js | no test |
| FR-AC-06 | UC-27 | features/vehicles/CompleteRepairs.jsx | POST /api/vehicles/:id/repairs/complete | modules/repairs/repairs.service.js | no test |
| FR-AC-07 | UC-27 | features/vehicles/RepairForm.jsx | POST /api/vehicles/:id/repairs | modules/repairs/repairs.service.js | no test |
| FR-CU-01 | UC-05 | features/public/CarsPage.jsx, features/public/HomePage.jsx | GET /api/vehicles | modules/public-cars/publicCars.repository.js | no test |
| FR-CU-02 | UC-05 | features/public/FilterForm.jsx | GET /api/vehicles | packages/shared/src/publicSchemas.js, modules/public-cars/publicCars.repository.js | no test |
| FR-CU-03 | UC-05 | features/public/CarsPage.jsx, features/public/Pager.jsx | GET /api/vehicles | modules/public-cars/publicCars.repository.js | packages/shared/tests/schemas.test.js (paging only) |
| FR-CU-04 | UC-05 | features/public/CarPage.jsx | GET /api/vehicles/:id | modules/public-cars/publicCars.repository.js | no test |
| FR-CU-05 | UC-06 | features/public/CarPage.jsx | GET /api/vehicles/:id/inspection-report | modules/public-cars/publicCars.service.js | no test |
| FR-BM-06 | UC-28 | features/vehicles/VehiclesPage.jsx | GET /api/vehicles/manage | modules/vehicles/vehicles.service.js | no test |
| FR-IV-01 | UC-28 | features/vehicles/StockPage.jsx | GET /api/vehicles/stock | modules/vehicles/stock.service.js | no test |
| FR-IV-05 | UC-28 | features/vehicles/StockPage.jsx | GET /api/vehicles/stock | packages/shared/src/ageing.js, modules/vehicles/stock.service.js | no test |
| FR-NT-04 | UC-39 | features/sell/MyRequestsPage.jsx | npm run job:expire, hourly | apps/api/src/jobs/expireOverdue.js, apps/api/src/jobs/scheduler.js | no test (only the expiry of sell requests is in the 35%) |
| FR-NT-01 | UC-04 | features/account/NotificationsPage.jsx, web/app/Header.jsx | /api/notifications | lib/notify.js, modules/notifications/notifications.service.js | apps/api/tests/notifications.test.js (not the count and mark all) |
| FR-NT-02 | UC-04 |  |  | lib/notify.js, lib/mailer.js | apps/api/tests/notifications.test.js (a failed e-mail: no test; real sending is not built) |
| NFR-SC-01 |  |  |  | lib/password.js | apps/api/tests/tokens.test.js |
| NFR-SC-02 |  |  |  | apps/api/src/middleware/authenticate.js, lib/assertBranchAccess.js | apps/api/tests/access.test.js |
| NFR-SC-04 |  |  |  | modules/auth/auth.service.js, lib/tokens.js | apps/api/tests/auth.refresh.test.js |
| NFR-SC-05 |  |  |  | apps/api/src/middleware/validate.js, packages/shared/src/schemas.js | apps/api/tests/errors.test.js |
| NFR-SC-06 |  |  |  | apps/api/src/middleware/rateLimit.js | apps/api/tests/access.test.js (login; not uploads) |
| NFR-SC-07 |  |  |  | lib/files.js | no test |
| NFR-SC-08 |  |  |  | modules/public-cars/publicCars.repository.js | no test (checked by hand) |
| NFR-SC-09 |  |  |  | apps/api/src/config/env.js, .gitignore | apps/api/tests/env.test.js |
| NFR-SC-10 |  |  |  | lib/activityLog.js, lib/changeStatus.js | no test |
| NFR-SC-11 |  |  |  | modules/inspections/inspectionReview.service.js | no test (transactions only; backups are not set up) |
| NFR-RL-01 |  | web/app/pages.jsx |  | apps/api/src/middleware/errorHandler.js | apps/api/tests/errors.test.js |
| NFR-RL-03 |  |  |  | modules/vehicles/vehicles.service.js | no test |
| NFR-CR-01 |  |  |  | apps/api/src/config/transitions.js, lib/changeStatus.js | no test |
| NFR-TS-01 |  |  |  |  | not met (tests stopped in S2, Umer's decision) |
| NFR-MT-01 |  |  |  | modules/vehicles/vehicles.routes.js | not testable |
| NFR-MT-02 |  |  |  | apps/api/src/app.js | not testable |
| NFR-MT-04 |  |  |  | apps/api/db/migrations/001_create_accounts.js | not testable |
| NFR-MT-05 |  |  |  | packages/shared/src/constants.js | packages/shared/tests/constants.test.js (in code, not yet a settings screen) |
| NFR-MT-06 |  |  |  | eslint.config.js | npm run lint |
| NFR-US-02 |  | features/public/CarsPage.jsx |  |  | no test (checked by hand at 360 and 768 px) |
| NFR-US-03 |  | web/components/ui.jsx |  |  | no test |
| NFR-US-04 |  | web/index.css |  |  | no test (labels and login keyboard checked by hand) |
| NFR-PF-01 |  | features/public/HomePage.jsx |  |  | no test (not measured) |
| NFR-PF-02 |  |  |  | apps/api/src/config/db.js | no test (measured by hand: 0.1 to 0.4 s warm) |
| NFR-PF-03 |  | web/components/PhotoUpload.jsx |  | web/lib/api.js | no test (not measured) |
| FR-AC-08 | UC-27 | features/vehicles/CostSection.jsx | GET /api/vehicles/:id/repairs/cost | modules/repairs/cost.service.js | no test |
| FR-SS-02 | UC-14, UC-18 | features/vehicles/DocumentsSection.jsx | /api/vehicles/:id/documents | modules/documents/documents.service.js | no test |
| FR-CU-07 | UC-07 | features/favourites/FavouritesPage.jsx, features/favourites/FavouriteButton.jsx | /api/favourites | modules/favourites/favourites.service.js | no test |
| FR-NT-05 | UC-14, UC-15, UC-18 | | | lib/files.js | no test |
| FR-BM-04 | UC-30 | features/vehicles/ChangePrice.jsx | POST /api/vehicles/:id/price | modules/vehicles/price.service.js | no test |
| FR-IV-06 | UC-30 | features/vehicles/VehicleHistory.jsx | GET /api/vehicles/:id/history | modules/vehicles/vehicleHistory.repository.js | no test |
| FR-IN-11 | UC-35 | features/admin/ChecklistPage.jsx | /api/checklist-items | modules/checklist/checklist.service.js | no test |
| FR-AD-01 | UC-33 | features/admin/UsersPage.jsx | /api/users | modules/users/users.service.js | no test |
| FR-AD-02 | UC-33 | features/admin/UserDialog.jsx | /api/users | packages/shared/src/adminSchemas.js, modules/users/users.service.js | no test |
| FR-AD-03 | UC-34 | features/admin/BranchesPage.jsx | /api/branches | modules/branches/branches.service.js | no test |
| FR-AD-06 | UC-36 | features/admin/ActivityPage.jsx | GET /api/activity-logs | modules/activity/activity.repository.js, lib/activityLog.js | no test |

## No automated test

19 of 79 requirements have at least a part tested automatically. These 56 have no automated test:

FR-AD-07, FR-CU-11, FR-CU-12, FR-BM-01, FR-SS-01, FR-SS-08, FR-AC-02, FR-AC-03, FR-AC-05, FR-IN-01, FR-IN-02, FR-IN-03, FR-IN-04, FR-IN-05, FR-IN-06, FR-IN-07, FR-IN-08, FR-BM-02, FR-BM-03, FR-AC-04, FR-SS-03, FR-SS-04, FR-AC-06, FR-AC-07, FR-CU-01, FR-CU-02, FR-CU-04, FR-CU-05, FR-BM-06, FR-IV-01, FR-IV-05, FR-NT-04, NFR-SC-07, NFR-SC-08, NFR-SC-10, NFR-SC-11, NFR-RL-03, NFR-CR-01, NFR-TS-01, NFR-US-02, NFR-US-03, NFR-US-04, NFR-PF-01, NFR-PF-02, NFR-PF-03, FR-AC-08.

Added in S10, also without a test: FR-NT-05, FR-BM-04, FR-IV-06, FR-IN-11, FR-AD-01, FR-AD-02, FR-AD-03, FR-AD-06, FR-SS-02, FR-CU-07.

## Not fully built (say so in the viva)

- FR-CU-12: sell requests only; inquiries and bookings come later.
- FR-NT-04: only the expiry of sell requests. FR-AC-01: Booked, Sold and Delivered are not used yet. FR-IV-05: the ageing ranges are in LIMITS, not in a settings screen.
- UC-35: only the checklist. Permissions (FR-AD-04) and settings (FR-AD-05) come later.
- FR-NT-02: e-mails are printed in development; real sending is not built.
- NFR-SC-11: no backups are set up.
- NFR-TS-01: no automated tests after S2 (Umer's decision).
