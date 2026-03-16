# Khayma Admin Hub — Project Structure Reference

## Tech Stack

| Category | Technology | Version |
|---|---|---|
| Framework | React | 18.3.1 |
| Language | TypeScript | 5.8.3 |
| Build Tool | Vite (SWC) | 7.3.1 |
| Router | React Router | 6.30.1 |
| State Management | Zustand | 5.0.10 |
| Server State | TanStack React Query | 5.83.0 |
| HTTP Client | Axios | 1.13.2 |
| UI Primitives | Radix UI + shadcn/ui | latest |
| Styling | Tailwind CSS | 3.4.17 |
| Forms | React Hook Form | 7.61.1 |
| Validation | Zod | 3.25.76 |
| Icons | Lucide React | 0.462.0 |
| Charts | Recharts | 2.15.4 |
| Notifications | Sonner + shadcn Toast | latest |
| Date Handling | date-fns | 3.6.0 |

---

## Directory Tree

```
khayma-admin-hub/
├── index.html                    # HTML entry point
├── vite.config.ts                # Vite config — port 8080, @ alias
├── tailwind.config.ts            # Tailwind + custom colors, fonts, animations
├── tsconfig.json                 # TS root config (references app + node)
├── tsconfig.app.json             # App TS config — ES2020, noImplicitAny off
├── tsconfig.node.json            # Node TS config for tooling
├── postcss.config.js             # PostCSS (Tailwind + Autoprefixer)
├── eslint.config.js              # ESLint rules
├── components.json               # shadcn/ui CLI config
├── .env                          # Environment variables (not committed)
├── .env.example                  # Environment variable template
├── package.json                  # Dependencies and scripts
│
└── src/
    ├── main.tsx                  # React root — mounts <App />
    ├── App.tsx                   # Router setup + global providers
    ├── index.css                 # Global CSS + Tailwind directives
    ├── App.css                   # App-level styles
    ├── vite-env.d.ts             # Vite type shims
    │
    ├── assets/
    │   └── logo.png
    │
    ├── data/
    │   └── mockData.ts           # Static mock data (for dev/fallback)
    │
    ├── lib/
    │   ├── axios.ts              # Axios instance with base URL + interceptors
    │   └── utils.ts              # Shared helpers (cn(), etc.)
    │
    ├── layouts/
    │   └── AdminLayout.tsx       # Sidebar + header shell for all admin pages
    │
    ├── types/                    # TypeScript interfaces and type aliases
    │   ├── index.ts              # Re-exports all types
    │   ├── api.ts                # Generic API response shapes
    │   ├── brand.ts
    │   ├── category.ts
    │   ├── color.ts
    │   ├── customer.ts
    │   ├── order.ts
    │   ├── pagination.ts
    │   └── size.ts
    │
    ├── services/                 # API call layer (Axios-based)
    │   ├── index.ts              # Re-exports all services
    │   ├── authService.ts
    │   ├── adminService.ts
    │   ├── bannerService.ts
    │   ├── brandService.ts
    │   ├── categoryService.ts
    │   ├── cityService.ts
    │   ├── colorService.ts
    │   ├── commonQuestionService.ts
    │   ├── customerService.ts
    │   ├── deliveryMethodService.ts
    │   ├── orderService.ts
    │   ├── paymentGatewayService.ts
    │   ├── paymentMethodService.ts
    │   ├── productService.ts
    │   ├── promoCodeService.ts
    │   ├── reviewService.ts
    │   ├── roleService.ts
    │   ├── sizeService.ts
    │   └── userService.ts
    │
    ├── store/                    # Zustand global state stores
    │   ├── index.ts              # Re-exports all stores
    │   ├── authStore.ts
    │   ├── brandStore.ts
    │   ├── categoryStore.ts
    │   ├── cityStore.ts
    │   ├── colorStore.ts
    │   ├── contentStore.ts
    │   ├── deliveryMethodStore.ts
    │   ├── orderStore.ts
    │   ├── paymentStore.ts
    │   ├── productStore.ts
    │   ├── promoCodeStore.ts
    │   ├── reviewStore.ts
    │   ├── roleStore.ts
    │   ├── sizeStore.ts
    │   └── userStore.ts
    │
    ├── hooks/                    # Custom React hooks
    │   ├── use-mobile.tsx        # Responsive breakpoint detection
    │   ├── use-toast.ts          # Toast helper
    │   ├── usePagination.ts      # Shared pagination logic
    │   ├── customers/
    │   │   └── useCustomerData.ts
    │   ├── orders/
    │   │   ├── useOrderActions.ts
    │   │   └── useOrderData.ts
    │   └── products/
    │       ├── index.ts
    │       ├── useProductData.ts
    │       ├── useProductForm.ts
    │       └── useVariationManagement.ts
    │
    ├── components/
    │   ├── NavLink.tsx           # Sidebar nav link with active state
    │   │
    │   ├── auth/
    │   │   └── ProtectedRoute.tsx  # Redirects unauthenticated users to /login
    │   │
    │   ├── ui/                   # shadcn/ui primitive components (DO NOT EDIT)
    │   │   ├── accordion.tsx
    │   │   ├── alert.tsx
    │   │   ├── alert-dialog.tsx
    │   │   ├── avatar.tsx
    │   │   ├── badge.tsx
    │   │   ├── button.tsx
    │   │   ├── card.tsx
    │   │   ├── checkbox.tsx
    │   │   ├── command.tsx
    │   │   ├── dialog.tsx
    │   │   ├── drawer.tsx
    │   │   ├── dropdown-menu.tsx
    │   │   ├── form.tsx
    │   │   ├── form-select-field.tsx   # Custom RHF select wrapper
    │   │   ├── form-switch-field.tsx   # Custom RHF switch wrapper
    │   │   ├── form-text-field.tsx     # Custom RHF input wrapper
    │   │   ├── form-textarea-field.tsx # Custom RHF textarea wrapper
    │   │   ├── input.tsx
    │   │   ├── label.tsx
    │   │   ├── pagination.tsx
    │   │   ├── popover.tsx
    │   │   ├── select.tsx
    │   │   ├── sonner.tsx
    │   │   ├── table.tsx
    │   │   ├── tabs.tsx
    │   │   ├── textarea.tsx
    │   │   ├── toast.tsx
    │   │   ├── toaster.tsx
    │   │   ├── toggle.tsx
    │   │   ├── tooltip.tsx
    │   │   └── use-toast.ts
    │   │
    │   ├── admin/                # Feature-level admin components
    │   │   ├── admins/
    │   │   ├── categories/
    │   │   ├── customers/
    │   │   ├── orders/
    │   │   └── sizes/
    │   │       
    │   ├── colors/
    │   └── products/
    └── pages/                    # One file per route 
       
```
## Architectural Layers

### `pages/`
Route-level components. Each file maps 1:1 to a route. Pages compose feature components and call hooks to fetch/mutate data. Keep pages thin — business logic goes in hooks.

### `components/admin/`
Feature-specific components scoped to admin functionality. Dialogs (create/edit/delete), tables, cards, and other domain widgets live here. Organized into subfolders by domain when there are multiple related components.

### `components/ui/`
Auto-generated shadcn/ui primitive components. Do not hand-edit these. Add new primitives via `npx shadcn-ui@latest add <component>`. Custom form field wrappers (`form-text-field.tsx`, etc.) are the exception — these integrate shadcn/ui with React Hook Form.

### `services/`
Pure API functions. Each file corresponds to one backend resource. Functions call the shared Axios instance from `lib/axios.ts` and return typed responses. No state, no side effects beyond the HTTP call.

### `store/`
Zustand stores for global client state. Each store manages one domain. Use stores for UI state and data that must persist across route changes. Server data (fetched from API) should live in React Query cache, not in stores.

### `hooks/`
Custom React hooks that encapsulate data fetching, mutations, and related UI state. Feature hooks (e.g., `useOrderData`, `useProductForm`) live in domain subfolders. Generic hooks (`usePagination`, `use-mobile`) live at the root of `hooks/`.

### `types/`
TypeScript interfaces and type aliases. Re-exported from `types/index.ts`. Add new types here rather than co-locating them in component files.

### `lib/`
- `axios.ts` — configured Axios instance (base URL from `.env`, auth token injection)
- `utils.ts` — `cn()` (Tailwind class merger) and other shared helpers

### `layouts/`
Wrapper components that provide consistent page structure. `AdminLayout` renders the sidebar and header around page content.

---

## Services Index

| Service File | Domain |
|---|---|
| `authService.ts` | Login, logout, token management |
| `adminService.ts` | Admin user CRUD |
| `bannerService.ts` | Homepage banners |
| `brandService.ts` | Product brands |
| `categoryService.ts` | Categories and subcategories |
| `cityService.ts` | Cities and city-level shipping |
| `colorService.ts` | Product colors |
| `commonQuestionService.ts` | FAQ / common questions |
| `customerService.ts` | Customer accounts |
| `deliveryMethodService.ts` | Delivery methods |
| `orderService.ts` | Orders and order status |
| `paymentGatewayService.ts` | Payment gateway config |
| `paymentMethodService.ts` | Payment method options |
| `productService.ts` | Products and variations |
| `promoCodeService.ts` | Promo/discount codes |
| `reviewService.ts` | Product reviews |
| `roleService.ts` | Admin roles and permissions |
| `sizeService.ts` | Product sizes |
| `userService.ts` | End-user accounts |

---

## State Stores Index

| Store File | Domain |
|---|---|
| `authStore.ts` | Current admin session / token |
| `brandStore.ts` | Brand list state |
| `categoryStore.ts` | Category + subcategory state |
| `cityStore.ts` | City list state |
| `colorStore.ts` | Color list state |
| `contentStore.ts` | CMS / content state |
| `deliveryMethodStore.ts` | Delivery method state |
| `orderStore.ts` | Order filters + list state |
| `paymentStore.ts` | Payment config state |
| `productStore.ts` | Product list + filter state |
| `promoCodeStore.ts` | Promo code list state |
| `reviewStore.ts` | Review list state |
| `roleStore.ts` | Admin roles state |
| `sizeStore.ts` | Size list state |
| `userStore.ts` | User list state |

---

## Key Conventions

### Path Alias
All imports use `@/` as an alias for `src/`. Example:
```ts
import { Button } from "@/components/ui/button";
import { orderService } from "@/services";
```

### Protected Routes
Wrap any route that requires authentication with `<ProtectedRoute>` in `App.tsx`. The component lives at `src/components/auth/ProtectedRoute.tsx` and reads auth state from `authStore`.

### Form Pattern
Forms use **React Hook Form** + **Zod** for schema validation:
```ts
const schema = z.object({ name: z.string().min(1) });
const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
```
Use the custom wrappers in `components/ui/form-text-field.tsx`, `form-select-field.tsx`, etc. to keep form fields consistent.

### Dialog Pattern
CRUD operations open a `Dialog` component (typically a `*FormDialog.tsx` in `components/admin/`). The parent page manages open/close state and passes the target entity as a prop.

### Pagination
Use the shared `usePagination` hook from `hooks/usePagination.ts` and the `Pagination` component from `components/admin/Pagination.tsx`.
