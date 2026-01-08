# E-Commerce Frontend

React + TypeScript frontend application for the e-commerce platform.

## Features

- **Customer Features:**
  - Browse products with search and category filters
  - View product details
  - Add products to cart
  - Checkout and place orders
  - User authentication (login/signup)

- **Admin Features:**
  - Create new products
  - Upload product images
  - View all orders
  - Update order status

## Tech Stack

- React 18
- TypeScript
- Vite
- React Router v6
- Axios
- CSS Modules

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

The application will run on `http://localhost:3000`

## Backend API

The frontend expects the backend API to be running on `http://localhost:8080/api/v1`

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── context/       # React Context providers
├── services/      # API service layer
├── types/         # TypeScript type definitions
└── utils/         # Utility functions
```

## Environment

- Node.js 18+
- npm or yarn

## Build

```bash
npm run build
```

## Preview Production Build

```bash
npm run preview
```
