# Green Valley School — School Management System (front end)

Pure HTML/CSS/JS. Open `index.html` by double-clicking. All data lives in localStorage via `js/data.js`.

## Structure
- `index.html` — public site (home, about, features, services, contact)
- `pricing.html`, `login.html`, `signup.html` — SaaS demo pages
- `app.html` — dashboard with all 33 modules
- `dynamic.html` — the "make it dynamic" upgrade page
- `js/data.js` — storage layer (list/get/create/update/remove per module)
- `js/modules.js` — module and field definitions
- `js/crud.js` — generic CRUD screen (search, sort, pagination, forms, delete/cancel)
- `js/app.js` — dashboard, sidebar, export/import

## Notes
- Financial and log modules (challans, payments, expenses, payroll, audit log, subscriptions) cannot be deleted — only cancelled or reversed with a reason.
- Export/Import JSON from the top bar. Print from the browser for reports.