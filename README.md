# FastAPI Multi-Vendor E-Commerce System

A full-stack marketplace built with **FastAPI** backend and **React + Vite** frontend. Supports **customers**, **vendors**, and **admins** with role-based access, live dashboards, product management, cart/order workflows, and vendor approval flows.

---

## Overview

- **Customers** browse, add to cart, purchase, and view orders.
- **Vendors** manage products, monitor orders, and stock.
- **Admins** oversee platform activity, approve vendors, and review metrics.

Codebase:
- `backend/`: FastAPI, database, security
- `frontend/`: React, route pages, dashboard UI

---

## Tech Stack

| Layer | Tech |
|---|---|
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Database | SQL (via ORM) |
| Authentication | JWT Bearer tokens |
| Authorization | Role-based access control (RBAC) |
| Frontend | React, Vite, Tailwind CSS |
| UI Icons | Lucide React |

---

## Features

### Customer
- Register/login, browse products, view details
- Add items to cart, checkout, view order history

### Vendor
- Register, manage products, view vendor orders, monitor stock levels

### Admin
- Platform dashboard with live analytics
- View and approve pending vendors
- Manage all users, products, and view platform metrics

---

## Role-Based Access Control (RBAC)

- **Roles:** Customer, Vendor, Admin
- Protected routes are enforced via dependencies such as:
  - `require_admin`
  - Vendor authorization dependencies
  - Authenticated user dependencies
- Centralized permission management ensures secure, scalable route protection

---

## Backend Architecture

The backend is organized into modules:

- `models/` – SQLAlchemy ORM models
- `schemas/` – Pydantic request/response schemas
- `routes/` – API route definitions
- `dependencies/` – Reusable dependencies for auth and DB
- `core/` – Security, config helpers
- `utils/` – Enums and utilities

**Responsibilities:**
- User authentication with JWT
- Role-based access enforcement
- CRUD operations for users, products, orders
- Admin/vendor separation of concerns

---

## Frontend Architecture

Single-page React app with route-based pages:

### Main Pages
- Home
- Products & Product Details
- Cart & Checkout
- Customer Orders
- Vendor Dashboard
- Admin Dashboard
- Login/Register

### Frontend Responsibilities
- Role-aware UI rendering
- API communication via shared utility
- Live analytics and data display
- Responsive layout and user experience

---

## Key Endpoints

### Admin Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/overview` | Analytics overview (users, vendors, products, inventory) |
| GET | `/admin/vendors` | List all vendors with details |
| GET | `/admin/products` | List all products |
| GET | `/admin/users` | List all users |
| PATCH | `/admin/vendors/{vendor_id}/approve` | Approve pending vendor |

**Example: `/admin/overview` response**
```json
{
  "vendor_count": 3,
  "approved_vendors": 2,
  "pending_vendors": 1,
  "product_count": 6,
  "total_stock_units": 222,
  "inventory_value": 6689057
}
```

### Vendor Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/vendors/me/products` | Vendor's own products |
| GET | `/vendors/me/orders` | Orders related to the vendor |

---

## Authentication Flow
1. User logs in.
2. Backend validates credentials and issues JWT token.
3. Frontend stores token (memory/local storage).
4. Token sent in `Authorization: Bearer <token>` header for protected requests.
5. Backend verifies token and enforces role-specific access.

---

## Dashboards

### Admin Dashboard
- Displays platform metrics, vendor approvals, user stats
- Shows inventory, stock levels, analytics, and approval actions

### Vendor Dashboard
- Shows own products, orders, stock status
- Highlights low-stock items and inventory value

---

## Setup

### Backend
```bash
cd backend
python -m venv venv
# Activate environment:
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Runs on: [http://127.0.0.1:8000](http://127.0.0.1:8000)

API docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on: [http://127.0.0.1:5173](http://127.0.0.1:5173)

### Environment Variables
Set in `.env`:
```env
VITE_API_URL=http://127.0.0.1:8000
```

---

## GitHub Setup

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```

Use `--force` if remote conflicts occur.

---

## `.gitignore`

Includes common Python, Node, OS, and IDE ignores to keep repo clean.

```gitignore
# Python
__pycache__/
*.py[cod]
*.pyo
*.pyd
*.sqlite3
*.db
*.log
.venv/
venv/
env/

# FastAPI / Python tooling
.pytest_cache/
.mypy_cache/
.coverage
htmlcov/
.dist/
build/
*.egg-info/

# Environment
.env
.env.*

# Frontend
frontend/node_modules/
frontend/dist/
frontend/.vite/

# OS / Editor
.DS_Store
Thumbs.db
.vscode/
.idea/

# Git
*.orig
```

---

## Current Status
- Role-based route protection
- Admin vendor approval flow
- Live admin overview
- Vendor and admin dashboards
- React frontend with role-based pages
- Ready for further scaling and features

---

## License
For educational and portfolio purposes unless explicitly licensed for production use.