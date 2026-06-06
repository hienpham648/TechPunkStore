# TechPunkStore Frontend

React storefront for the TechPunkStore e-commerce system.

## Stack

- React
- Vite
- Tailwind CSS
- React Router
- Axios
- React Hot Toast

## Features

- Product listing and product detail pages
- Category/filter browsing
- Cart and checkout flow
- Login, registration, Google login, and profile access
- Order history and payment page
- Admin product/order management routes
- AI assistant widget
- Live chat widget

## Environment

Create a local `.env` file from [.env.example](./.env.example):

```env
VITE_API_URL=http://localhost:8080/api/v1
```

## Development

```powershell
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

## Build

```powershell
npm.cmd run build
```

## Project Structure

```text
src/
  api/          API clients
  components/   Shared layout, common UI, AI and chat widgets
  features/     Auth, catalog, cart, checkout, admin modules
  hooks/        Reusable React hooks
  routes/       App route definitions and guards
  store/        Client-side state helpers
  utils/        Formatting and storage helpers
```
