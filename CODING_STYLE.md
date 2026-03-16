# Khayma Admin Hub — Coding Style

## Naming

| What | Convention | Example |
|---|---|---|
| Components / Pages | PascalCase | `BrandFormDialog.tsx`, `Orders.tsx` |
| Hooks | `use` prefix, camelCase | `useOrderData.ts` |
| Services | `Service` suffix | `orderService.ts` |
| Stores | `Store` suffix | `orderStore.ts` |
| Types | camelCase, singular | `order.ts` |

Use domain subfolders when 2+ related files exist: `hooks/orders/`, `components/admin/orders/`.

---

## Imports

Order: React → third-party → `@/types` → `@/services` → `@/store` → `@/hooks` → `@/components`.
Always use `@/` alias, never relative paths.

---

## TypeScript

- Union types for statuses: `type OrderStatus = 'pending' | 'processing' | 'shipped'`
- Bilingual fields: `name_ar`, `name_en` — always define both
- Optional fields: use `?`
- Explicit `Promise<T>` return types on service functions

---

## Services

Named object export, one file per resource, `BASE_PATH` at top:

```ts
const BASE_PATH = `${ADMIN_V1}/orders`;

export const orderService = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    // append filters...
    const response = await api.get(`${BASE_PATH}?${params.toString()}`);
    return response.data?.data || response.data;  // always unwrap this way
  },
  getById: async (id) => { const r = await api.get(`${BASE_PATH}/${id}`); return r.data?.data || r.data; },
  update:  async (id, data) => { const r = await api.patch(`${BASE_PATH}/${id}`, data); return r.data?.data || r.data; },
  delete:  async (id) => { const r = await api.delete(`${BASE_PATH}/${id}`); return r.data?.data || r.data; },
};
```

Never import raw `axios` — always use `api` from `@/lib/axios`.

---

## Zustand Stores

```ts
interface OrderState {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  setOrders: (orders: Order[]) => void;
  reset: () => void;
}

const initialState = { orders: [], isLoading: false, error: null };

export const useOrderStore = create<OrderState>((set) => ({
  ...initialState,
  setOrders: (orders) => set({ orders }),
  reset: () => set(initialState),
}));
```

State + actions in one interface. Always include `reset()`. Use `set(state => ...)` for mutations that read current state.

---

## Custom Hooks

```ts
export function useOrderData(orderId) {
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try { /* call service, setOrder */ }
    catch (err) { /* setError, toast */ }
    finally { setIsLoading(false); }
  }, [orderId]);

  useEffect(() => { fetch(); }, [fetch]);
  return { order, isLoading, error, refetch: fetch };
}
```

Always return `{ data, isLoading, error, refetch }`. Domain hooks in `hooks/<domain>/`, generic in `hooks/`.

---

## Page Components

```tsx
const statusOptions = [{ value: 'all', label: 'الكل' }]; // module-level, not inside component

export default function Orders() {
  return (
    <AdminLayout title="الطلبات">
      <div className="animate-fade-in space-y-6">
        {isLoading && <LoadingState />}
        {error && !isLoading && <ErrorState message={error} onRetry={fetch} />}
        {!isLoading && !error && (
          items.length === 0 ? <EmptyState /> : <OrdersTable orders={items} />
        )}
      </div>
    </AdminLayout>
  );
}
```

Default export. Render order: **Loading → Error → Empty → Data**. Filter arrays are module-level constants.

---

## Dialog Components

```tsx
interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: T) => Promise<void>;
  entity?: Entity | null;   // undefined = create, value = edit
  isLoading?: boolean;
}

export function EntityFormDialog({ open, onOpenChange, onSubmit, entity, isLoading = false }: Props) {
  useEffect(() => {
    setFormData(entity ? { ...entity } : defaultValues);
    setErrors({});
  }, [entity, open]); // reset on every open
  // ...
}
```

Named export. `useEffect([entity, open])` resets the form. `validateForm()` returns boolean. Submit button shows `<Loader2 className="animate-spin" />` when loading.

---

## Error Handling

```ts
try {
  await service.doSomething();
} catch (err: any) {
  const msg = err?.response?.data?.message || 'رسالة خطأ بالعربية';
  setError(msg);
  toast({ title: 'خطأ', description: msg, variant: 'destructive' });
} finally {
  setIsLoading(false);
}
```

Every async op needs `try/catch/finally`. Always provide an Arabic fallback message.

---

## Styling

Tailwind only — no inline `style`, no CSS modules. Common classes:

| Use | Class |
|---|---|
| Page entrance | `animate-fade-in` |
| Section spacing | `space-y-6` |
| Card wrapper | `rounded-xl border border-border bg-card` |
| Error text | `text-destructive` |
| Invalid input | `border-destructive` |
| Spinner | `<Loader2 className="h-4 w-4 animate-spin" />` |

Use `cn()` from `@/lib/utils` for conditional classes. Don't hand-edit `components/ui/` — use `npx shadcn-ui@latest add`.

---

## RTL & Bilingual

- All UI text (labels, toasts, errors) is in **Arabic**
- Data fields always have `_ar` and `_en` pairs — both required in forms
- Icon placement inside inputs: `right-3` not `left-3`
- Spacing: prefer `mr-*` / `pr-*` over `ml-*` / `pl-*`

---

## Pagination

**Server-side** (list pages): use `PaginationMeta` state + `<Pagination>` from `@/components/admin/Pagination`.
**Client-side** (small datasets): use `usePagination(items, { itemsPerPage: 10 })` from `@/hooks/usePagination`.
Call `resetToFirstPage()` whenever filters change.
