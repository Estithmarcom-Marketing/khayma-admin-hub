# Khayma Admin Hub

A full-featured e-commerce admin dashboard built with React, TypeScript, and Tailwind CSS. It provides a centralized control panel for managing products, orders, customers, inventory, promotions, and admin users for the Khayma platform.

---

## Tech Stack

- **React 18** + **TypeScript 5** — UI and type safety
- **Vite 7** (SWC) — build tooling and dev server
- **React Router 6** — client-side routing
- **Zustand** — global client state management
- **TanStack React Query** — server state and data fetching
- **Axios** — HTTP client
- **shadcn/ui** + **Radix UI** — accessible UI primitives
- **Tailwind CSS** — utility-first styling
- **React Hook Form** + **Zod** — form handling and validation
- **Recharts** — data visualization

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (http://localhost:8080)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your values before running the app:

```bash
cp .env.example .env
```

---

## Project Structure

The codebase is organized into clearly separated layers: pages, feature components, services, Zustand stores, custom hooks, and TypeScript types.

For a full annotated directory tree, routing map, services index, store index, and architectural conventions, see:

**[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)**

---

## Key Features

- **Dashboard** — sales charts, stats cards, and recent orders overview
- **Product Management** — full CRUD with image uploads and product variations
- **Order Management** — order list with filters, status updates, and detail view
- **Customer Management** — customer profiles with order history
- **Inventory** — brands, colors, sizes, and categories (with subcategories)
- **Logistics** — cities, delivery methods, and shipping configuration
- **Promotions** — promo codes management
- **Content** — banners, common questions (FAQ), and customer reviews
- **Admin & Roles** — admin user management with role-based permissions
- **Authentication** — JWT-based login with protected routes
