# ESP32 WiFi Security & Power Management Dashboard

## Overview

This is a full-stack web application that provides a dashboard interface for an ESP32-based WiFi security and power management tool. The application allows users to scan for WiFi networks, perform security testing attacks (like Pixie Dust, PIN bruteforce), monitor device power metrics, and view real-time logs. The project is branded as "FARHAN-Shot" and developed by Gtajisan.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state management with automatic refetching
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Theme**: Dark/light mode support via custom ThemeProvider with localStorage persistence
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Pattern**: RESTful JSON API endpoints under `/api/*`
- **Development Server**: Vite dev server proxied through Express for HMR support
- **Production Build**: esbuild bundles server code, Vite builds client assets

### Data Storage
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema Location**: `shared/schema.ts` - shared between client and server
- **Current Storage**: In-memory storage implementation (`MemStorage` class) for development
- **Database**: PostgreSQL (requires `DATABASE_URL` environment variable)
- **Validation**: Zod schemas for runtime type validation, integrated with Drizzle via `drizzle-zod`

### Key Data Models
- **Network**: WiFi network scan results (SSID, BSSID, signal strength, encryption, WPS status)
- **Attack**: Security testing sessions with status tracking and progress
- **PowerMetrics**: Device battery, voltage, temperature, and power mode
- **DeviceInfo**: ESP32 hardware information (chip, firmware, memory, uptime)
- **LogEntry**: Real-time activity logs with severity levels

### Design System
- Material Design principles optimized for technical dashboards
- Typography: Roboto Mono for technical data, Roboto for UI labels
- Responsive grid: 3-column desktop, 2-column tablet, single-column mobile
- CSS variables for consistent theming (defined in `client/src/index.css`)

## External Dependencies

### Frontend Libraries
- **@tanstack/react-query**: Server state management with automatic background refetching
- **@radix-ui/***: Accessible UI primitives (used by shadcn/ui components)
- **react-hook-form** + **@hookform/resolvers**: Form handling with Zod validation
- **lucide-react**: Icon library
- **class-variance-authority** + **clsx** + **tailwind-merge**: Styling utilities
- **wouter**: Lightweight client-side routing
- **recharts**: Charting library (available via shadcn chart component)

### Backend Libraries
- **express**: HTTP server framework
- **drizzle-orm** + **drizzle-kit**: Database ORM and migration tooling
- **pg**: PostgreSQL client driver
- **zod**: Schema validation
- **connect-pg-simple**: PostgreSQL session store (available for auth)

### Development Tools
- **Vite**: Frontend build tool and dev server
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Production server bundling
- **drizzle-kit**: Database schema push and migrations (`npm run db:push`)

### Database
- PostgreSQL database (provision via Replit Database tool)
- Connection string via `DATABASE_URL` environment variable
- Migrations output to `./migrations` directory