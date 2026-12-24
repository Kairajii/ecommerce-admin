# Ecommerce Admin Panel

React 18 + Vite + TypeScript, Tailwind and shadcn/ui, React Router, react-hook-form + zod, zustand.

## Setup

```bash
npm install
cp .env.example .env     # VITE_APP_API_URL=http://localhost:8080/api
npm run dev              # http://localhost:5173
npm run build
```

Start the backend first. Sign in with the admin created by `npm run seed` in the backend project.

## What it does

- Secure login (JWT, protected routes, auto logout when the token expires)
- Dashboard: revenue, orders waiting to ship, recent orders, low stock list
- Products: search, filter by status, add / edit with variants (SKU, price, old price), images, status, "show on home"
- Inventory: every variant with stock, set an exact number or add / remove units
- Orders: search and filter, order detail, move through confirmed, shipped, delivered, or cancel (cancelling returns
  stock; a paid cancelled order is flagged for refund)
- Categories: add and delete

## Structure

```
src/
  components/ui/            shadcn components
  components/layout/        sidebar, layout, private route
  components/commonComponents/  page header, empty / error states, badges, pagination
  components/products/      product form, stock dialog
  pages/                    one file per screen
  services/                 API calls (axios instance + one file per resource)
  stores/                   zustand auth store
  hooks/                    useFetch, useDebounce
```

## Notes

- Stock for an existing variant is changed only through the stock dialog, never by saving the product form. This stops
  an admin who left the form open from overwriting stock that was sold in the meantime.
- Removing a variant in the form switches it off instead of deleting it, so old orders keep a valid reference.
- Images are entered as URLs (no upload yet).
