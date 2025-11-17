# 🏪 E-Commerce Inventory Management System (Full Stack)

[![FastAPI](https://img.shields.io/badge/FastAPI-0.104.1-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?logo=postgresql)](https://www.postgresql.org/)

A production-grade **Full-Stack Inventory Management System** for e-commerce platforms with a modern admin dashboard.

**Tech Stack:**  
**Backend:** FastAPI • Python 3.11 • PostgreSQL • SQLAlchemy • Alembic  
**Frontend:** Next.js 14 • TypeScript • Tailwind CSS • Shadcn/ui • React Query

---

## 📋 Table of Contents
1. [Features](#-features)
2. [Project Structure](#-project-structure)
3. [Quick Start](#-quick-start)
4. [Database Schema](#-database-schema)
5. [API Endpoints](#-api-endpoints)
6. [Frontend Pages](#-frontend-pages)
7. [Development Workflow](#-development-workflow)
8. [Testing](#-testing)
9. [Deployment](#-deployment)
10. [Documentation](#-documentation)
11. [Contributing](#-contributing)

---

## 🎯 Features

### Backend (RESTful API)
✅ **Product Management** - Complete CRUD operations for products with SKU tracking  
✅ **Inventory Tracking** - Real-time stock levels with available/reserved quantities  
✅ **Order Processing** - Automatic stock deduction and reservation  
✅ **Stock Movements** - Complete audit trail of all inventory changes  
✅ **Multi-warehouse Support** - Track inventory across multiple locations  
✅ **Low Stock Alerts** - Automatic detection of products below reorder levels  
✅ **Transaction Safety** - ACID compliance for concurrent operations  
✅ **OpenAPI Documentation** - Auto-generated interactive API docs  

### Frontend (Admin Dashboard)
✅ **Modern UI** - Clean, responsive interface built with Shadcn/ui  
✅ **Product Management** - Create, edit, delete products with validation  
✅ **Inventory Dashboard** - Real-time stock monitoring with visual indicators  
✅ **Order Management** - Create and track orders with status updates  
✅ **Reports & Analytics** - Visual charts and data insights  
✅ **Search & Filters** - Quick product and order lookup  
✅ **Responsive Design** - Works on desktop, tablet, and mobile  
✅ **Type-Safe** - Full TypeScript integration with backend schemas  

---

## 📁 Project Structure

```
E-Commerce/
├── backend/                        # FastAPI Backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                # FastAPI application entry point
│   │   ├── config.py              # Application configuration
│   │   ├── database.py            # Database connection & session
│   │   ├── models.py              # SQLAlchemy ORM models
│   │   ├── schemas.py             # Pydantic validation schemas
│   │   ├── crud.py                # Database operations & business logic
│   │   ├── deps.py                # Dependency injection
│   │   ├── utils.py               # Utility functions
│   │   └── routers/               # API route handlers
│   │       ├── __init__.py
│   │       ├── products.py        # Product endpoints
│   │       ├── orders.py          # Order endpoints
│   │       └── inventory.py       # Inventory endpoints
│   ├── alembic/                   # Database migrations
│   │   ├── versions/              # Migration files
│   │   ├── env.py                 # Alembic environment
│   │   └── script.py.mako         # Migration template
│   ├── tests/                     # Backend tests
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_products.py
│   │   ├── test_inventory.py
│   │   └── test_orders.py
│   ├── Dockerfile                 # Backend container
│   ├── requirements.txt           # Python dependencies
│   ├── alembic.ini               # Alembic configuration
│   ├── pytest.ini                # Pytest configuration
│   └── README.md                 # Backend documentation
│
├── frontend/                      # Next.js Frontend
│   ├── app/                      # Next.js 14 App Router
│   │   ├── (auth)/               # Authentication routes (future)
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/          # Main dashboard routes
│   │   │   ├── layout.tsx        # Dashboard layout
│   │   │   ├── page.tsx          # Dashboard home
│   │   │   ├── products/
│   │   │   │   ├── page.tsx      # Products list
│   │   │   │   ├── new/          # Create product
│   │   │   │   └── [id]/         # Product details/edit
│   │   │   ├── inventory/
│   │   │   │   ├── page.tsx      # Inventory dashboard
│   │   │   │   ├── low-stock/    # Low stock alerts
│   │   │   │   └── [id]/         # Inventory details
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx      # Orders list
│   │   │   │   ├── new/          # Create order
│   │   │   │   └── [id]/         # Order details
│   │   │   ├── reports/
│   │   │   │   ├── sales/        # Sales reports
│   │   │   │   ├── inventory/    # Inventory reports
│   │   │   │   └── movements/    # Stock movements
│   │   │   └── settings/
│   │   ├── api/                  # API routes (if needed)
│   │   ├── layout.tsx            # Root layout
│   │   └── globals.css           # Global styles
│   ├── components/               # React components
│   │   ├── ui/                   # Shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── table.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── form.tsx
│   │   │   └── ...
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Breadcrumbs.tsx
│   │   ├── products/
│   │   │   ├── ProductTable.tsx
│   │   │   ├── ProductForm.tsx
│   │   │   ├── ProductCard.tsx
│   │   │   └── ProductSearch.tsx
│   │   ├── inventory/
│   │   │   ├── InventoryTable.tsx
│   │   │   ├── StockAdjustment.tsx
│   │   │   ├── LowStockAlert.tsx
│   │   │   └── StockChart.tsx
│   │   ├── orders/
│   │   │   ├── OrderTable.tsx
│   │   │   ├── OrderForm.tsx
│   │   │   ├── OrderDetails.tsx
│   │   │   └── OrderStatusBadge.tsx
│   │   └── common/
│   │       ├── LoadingSpinner.tsx
│   │       ├── ErrorMessage.tsx
│   │       ├── Pagination.tsx
│   │       └── EmptyState.tsx
│   ├── lib/                      # Utility libraries
│   │   ├── api.ts               # API client (axios/fetch)
│   │   ├── types.ts             # TypeScript types
│   │   ├── utils.ts             # Helper functions
│   │   ├── constants.ts         # App constants
│   │   └── validations.ts       # Zod schemas
│   ├── hooks/                    # Custom React hooks
│   │   ├── useProducts.ts
│   │   ├── useInventory.ts
│   │   ├── useOrders.ts
│   │   └── useDebounce.ts
│   ├── public/                   # Static assets
│   │   ├── images/
│   │   └── icons/
│   ├── styles/                   # Additional styles
│   ├── .env.local               # Environment variables
│   ├── next.config.js           # Next.js configuration
│   ├── tailwind.config.ts       # Tailwind configuration
│   ├── tsconfig.json            # TypeScript configuration
│   ├── package.json             # Node dependencies
│   └── README.md                # Frontend documentation
│
├── .env                          # Environment variables (root)
├── .env.example                  # Environment template
├── .gitignore                    # Git ignore rules
├── docker-compose.yml            # Full-stack orchestration
├── IMPLEMENTATION_PLAN.md        # Detailed development roadmap
└── README.md                     # This file
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ (for frontend development)
- **Python** 3.11+ (for backend development)
- **PostgreSQL** 15+ (database)

### Local Development Setup

#### Step 1: Install PostgreSQL
```bash
# Windows: Download from https://www.postgresql.org/download/windows/
# Use installer: postgresql-15.x-x-windows-x64.exe

# macOS: 
brew install postgresql@15
brew services start postgresql@15

# Linux (Ubuntu/Debian):
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

#### Step 2: Create Database
```bash
# Windows: Open SQL Shell (psql) or pgAdmin
# macOS/Linux: Open terminal

# Connect to PostgreSQL (use postgres user)
psql -U postgres

# Create database and user
CREATE DATABASE inventory_db;
CREATE USER inventory_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE inventory_db TO inventory_user;
\q
```

#### Step 3: Backend Setup
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Setup environment variables
cp ../.env.example ../.env

# Edit .env file with your database credentials:
# DATABASE_URL=postgresql://inventory_user:your_password@localhost:5432/inventory_db
# SECRET_KEY=your-secret-key-here

# Run database migrations
alembic upgrade head

# Start development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Access API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

#### Step 4: Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local

# Edit .env.local with backend API URL:
# NEXT_PUBLIC_API_URL=http://localhost:8000

# Run development server
npm run dev

# Access Dashboard: http://localhost:3000
```

### Quick Start Summary
```bash
# Terminal 1: Backend
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload

# Terminal 2: Frontend  
cd frontend
npm run dev

# Access:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:8000
# - API Docs: http://localhost:8000/docs
```

---

## 🗄️ Database Schema

### Core Tables

#### Products
```sql
- id (UUID, PK)
- name (VARCHAR)
- sku (VARCHAR, UNIQUE)
- description (TEXT)
- price (DECIMAL)
- cost (DECIMAL)
- category (VARCHAR)
- is_active (BOOLEAN)
- created_at, updated_at (TIMESTAMP)
```

#### Inventory
```sql
- id (UUID, PK)
- product_id (UUID, FK → products)
- warehouse_location (VARCHAR)
- quantity_available (INTEGER)
- quantity_reserved (INTEGER)
- reorder_level (INTEGER)
- reorder_quantity (INTEGER)
- last_restocked_at (TIMESTAMP)
- created_at, updated_at (TIMESTAMP)
```

#### Orders
```sql
- id (UUID, PK)
- order_number (VARCHAR, UNIQUE)
- customer_name (VARCHAR)
- customer_email (VARCHAR)
- status (ENUM: pending, confirmed, shipped, delivered, cancelled)
- total_amount (DECIMAL)
- notes (TEXT)
- created_at, updated_at (TIMESTAMP)
```

#### OrderItems
```sql
- id (UUID, PK)
- order_id (UUID, FK → orders)
- product_id (UUID, FK → products)
- quantity (INTEGER)
- unit_price (DECIMAL)
- subtotal (DECIMAL)
- created_at (TIMESTAMP)
```

#### StockMovements
```sql
- id (UUID, PK)
- product_id (UUID, FK → products)
- movement_type (ENUM: purchase, sale, adjustment, return, damage)
- quantity (INTEGER)
- reference_id (VARCHAR)
- warehouse_location (VARCHAR)
- notes (TEXT)
- created_by (VARCHAR)
- created_at (TIMESTAMP)
```

### Entity Relationships
```
Product ──1:N──> Inventory ──1:N──> StockMovement
   │
   └──1:N──> OrderItem ──N:1──> Order
```

---

## 🔌 API Endpoints

### Products API
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/products` | Create a new product |
| GET | `/api/products` | List all products (paginated) |
| GET | `/api/products/{id}` | Get product by ID |
| GET | `/api/products/sku/{sku}` | Get product by SKU |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product (soft delete) |

### Inventory API
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/inventory` | Create inventory record |
| GET | `/api/inventory` | List all inventory |
| GET | `/api/inventory/{id}` | Get inventory by ID |
| GET | `/api/inventory/product/{product_id}` | Get inventory for product |
| PUT | `/api/inventory/{id}` | Update inventory |
| POST | `/api/inventory/{id}/adjust` | Manual stock adjustment |
| GET | `/api/inventory/low-stock` | Get low stock alerts |
| GET | `/api/inventory/movements` | Get stock movement history |

### Orders API
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Create new order |
| GET | `/api/orders` | List all orders (paginated) |
| GET | `/api/orders/{id}` | Get order by ID |
| PUT | `/api/orders/{id}/status` | Update order status |
| POST | `/api/orders/{id}/cancel` | Cancel order (restore stock) |
| POST | `/api/orders/{id}/confirm` | Confirm order (deduct stock) |
| GET | `/api/orders/{id}/items` | Get order items |

### Health & System
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | API health check |
| GET | `/docs` | OpenAPI documentation (Swagger UI) |
| GET | `/redoc` | ReDoc documentation |

**Full API Documentation:** http://localhost:8000/docs

---

## 🎨 Frontend Pages

### Dashboard Home (`/`)
- **Key Metrics Cards**: Total Products, Low Stock Items, Pending Orders, Total Revenue
- **Recent Orders**: Table showing latest orders
- **Stock Level Chart**: Visual representation of inventory
- **Quick Actions**: Create Product, Create Order buttons

### Products Management (`/products`)
- **Products List**: Searchable, filterable table with pagination
- **Create Product** (`/products/new`): Form to add new products
- **Edit Product** (`/products/[id]`): Update product details
- **Product Details**: View complete product information with inventory

### Inventory Dashboard (`/inventory`)
- **Inventory Overview**: All products with stock levels
- **Low Stock Alerts** (`/inventory/low-stock`): Products below reorder level
- **Stock Adjustment**: Manually adjust inventory quantities
- **Stock Movements**: History of all stock changes
- **Warehouse View**: Filter by warehouse location

### Orders Management (`/orders`)
- **Orders List**: Filter by status, date range, customer
- **Create Order** (`/orders/new`): Multi-step order creation
- **Order Details** (`/orders/[id]`): Complete order information
- **Status Updates**: Change order status (pending → confirmed → shipped → delivered)
- **Cancel Order**: Restore stock on cancellation

### Reports & Analytics (`/reports`)
- **Sales Reports**: Revenue trends, top products
- **Inventory Reports**: Stock turnover, valuation
- **Stock Movement Analysis**: Movement trends by type

---

## 🛠️ Development Workflow
### Daily Development
```bash
# 1. Pull latest changes
git pull origin main

# 2. Start PostgreSQL (if not running as service)
# Windows: Check Services or pg_ctl start
# macOS: brew services start postgresql@15
# Linux: sudo systemctl start postgresql

# 3. Start Backend (Terminal 1)
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
uvicorn app.main:app --reload

# 4. Start Frontend (Terminal 2)
cd frontend
npm run dev

# 5. Make changes to backend or frontend

# 6. Run tests
# Backend:
cd backend
pytest

# Frontend:
cd frontend
npm test

# 7. Commit changes
git add .
git commit -m "feat: add feature description"
git push origin feature-branch
```

### Database Migrations
```bash
cd backend
venv\Scripts\activate

# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1

# View migration history
alembic history
```

### Code Quality
```bash
# Backend formatting
cd backend
black app/
isort app/
flake8 app/

# Frontend linting
cd frontend
npm run lint
npm run format
```

---

## 🧪 Testing

### Backend Tests
```bash
# Run all tests
cd backend
pytest

# Run with coverage
pytest --cov=app --cov-report=html

# Run specific test file
pytest tests/test_products.py

# Run specific test
pytest tests/test_products.py::test_create_product
```

### Frontend Tests
```bash
# Run unit tests
cd frontend
npm test

# Run tests in watch mode
npm test -- --watch

# Run E2E tests
npm run test:e2e

# Generate coverage report
npm test -- --coverage
```

### Integration Testing
```bash
# Test complete flow
1. Start PostgreSQL
2. Start Backend: cd backend && uvicorn app.main:app --reload
3. Run backend tests: cd backend && pytest
4. Start Frontend: cd frontend && npm run dev
5. Run frontend tests: cd frontend && npm test
6. Manual testing: Access http://localhost:3000
```

---

## 🚀 Deployment

### Production Build

#### Backend (Production Server)
```bash
# On your production server

# 1. Install PostgreSQL and create database
# 2. Clone repository
git clone <repository-url>
cd E-Commerce/backend

# 3. Setup Python environment
python -m venv venv
source venv/bin/activate  # Linux/macOS
# venv\Scripts\activate   # Windows

# 4. Install dependencies
pip install -r requirements.txt

# 5. Configure environment
# Create .env file with production values:
# DATABASE_URL=postgresql://user:pass@localhost:5432/inventory_db
# SECRET_KEY=<strong-random-secret>
# DEBUG=False
# CORS_ORIGINS=https://yourdomain.com

# 6. Run migrations
alembic upgrade head

# 7. Run with Gunicorn (production WSGI server)
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```

#### Frontend (Vercel - Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
cd frontend
vercel --prod

# Or build for static hosting
npm run build
npm run start  # Production server
```

### Alternative: Deploy to VPS/Cloud Server
```bash
# Backend with systemd service (Linux)
# Create /etc/systemd/system/inventory-backend.service

# Frontend with PM2
npm install -g pm2
cd frontend
npm run build
pm2 start npm --name "inventory-frontend" -- start
pm2 save
pm2 startup
```

### Environment Variables
#### Backend (`.env`)
```env
DATABASE_URL=postgresql://user:pass@host:5432/db
SECRET_KEY=your-super-secret-key
DEBUG=False
CORS_ORIGINS=https://yourdomain.com
LOG_LEVEL=INFO
```_LEVEL=INFO
```

#### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_APP_NAME=Inventory Management
```

---

## 📖 Documentation

### Project Documentation
- **[IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)** - Detailed 12-phase development guide
- **[backend/README.md](backend/README.md)** - Backend-specific documentation
- **[frontend/README.md](frontend/README.md)** - Frontend-specific documentation

### API Documentation
- **Swagger UI**: http://localhost:8000/docs (interactive)
- **ReDoc**: http://localhost:8000/redoc (clean reference)
- **OpenAPI Spec**: http://localhost:8000/openapi.json

### Database Documentation
- **ER Diagram**: See [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) Phase 2
- **Migration Guide**: See backend/README.md

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
   - Follow code style guidelines
   - Add tests for new features
   - Update documentation
4. **Run tests**
   ```bash
   # Backend
   pytest
   # Frontend
   npm test
   ```
5. **Commit your changes**
   ```bash
   git commit -m 'feat: add amazing feature'
   ```
6. **Push to your branch**
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### Code Style Guidelines
- **Backend**: Follow PEP 8, use Black formatter
- **Frontend**: Follow Airbnb style guide, use Prettier
- **Commits**: Use conventional commits (feat, fix, docs, etc.)
- **Tests**: Maintain >80% coverage

---

## 🔮 Future Enhancements

### Phase 13 (Planned)
- [ ] User authentication & authorization (JWT)
- [ ] Role-based access control (Admin, Manager, Viewer)
- [ ] Multi-warehouse management with transfers
- [ ] Barcode/QR code scanning
- [ ] Email notifications for low stock
- [ ] Advanced analytics & reporting
- [ ] Export to PDF/Excel
- [ ] Real-time updates with WebSockets
- [ ] Mobile app (React Native)
- [ ] Integration with external systems (Shopify, WooCommerce)

---

## 🛡️ License

This project is licensed under the **MIT License**.

---

## 👤 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 🙏 Acknowledgments

- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework
- [Next.js](https://nextjs.org/) - React framework
- [Shadcn/ui](https://ui.shadcn.com/) - Beautiful component library
- [PostgreSQL](https://www.postgresql.org/) - Powerful database

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/inventory/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/inventory/discussions)
- **Email**: support@example.com

---

## 📊 Project Status

**Current Phase**: Phase 1 Complete ✅  
**Next Phase**: Phase 2 - Database Layer  
**Overall Progress**: 8% (1/12 phases)

---

<div align="center">

**⭐ Star this repo if you find it helpful!**

Made with ❤️ using FastAPI & Next.js

</div>
