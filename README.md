# Omni E-commerce Frontend

A modern e-commerce storefront built with Next.js 16, React 19, TypeScript, and Tailwind CSS v4. The app connects to a backend API for products, categories, authentication, carts, and orders.

## Features

- Home page with featured products and category highlights
- Shop page with search, category filters, price filters, and sorting
- Product detail pages
- Cart management with quantity updates and removal
- Multi-step checkout flow
- Account area with login, registration, profile updates, and order history
- API integration through a shared client in `src/lib/api.ts`

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- ESLint

## Project Structure

```text
src/
  app/
    account/
    cart/
    checkout/
    orders/[id]/
    product/[id]/
    shop/
  components/
  context/
  lib/
```

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

Save that value in `.env.local`.

3. Start the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Available Scripts

- `npm run dev` starts the development server
- `npm run build` creates a production build
- `npm run start` runs the production server
- `npm run lint` runs ESLint

## API Notes

- The frontend uses `NEXT_PUBLIC_API_URL` when provided.
- If that variable is missing, requests fall back to `/api/v1`.
- Auth state is stored in browser `localStorage`.

## Important Files

- `src/lib/api.ts` central API client and request types
- `src/context/CartContext.tsx` cart state and cart actions
- `src/lib/products.ts` product adapters and placeholder image handling
- `src/app/account/page.tsx` authentication and account management UI

## Status

This project is set up as a frontend storefront and expects a compatible backend API to provide live commerce data.
