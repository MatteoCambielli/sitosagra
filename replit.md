# Restaurant Order Management System

## Overview

A full-stack restaurant order management system built for Italian sagra events. The application features real-time order tracking with separate interfaces for order entry and kitchen display. Built with React frontend, Express backend, and PostgreSQL database using Drizzle ORM. The system supports WebSocket connections for live updates and includes a mobile-responsive design that adapts between single-panel and dual-panel layouts.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack Query for server state and form management with React Hook Form
- **Routing**: Wouter for lightweight client-side routing
- **Mobile Strategy**: Responsive design with conditional panel rendering based on screen size

### Backend Architecture
- **Runtime**: Node.js with Express server
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful endpoints with WebSocket support for real-time updates
- **Data Layer**: In-memory storage implementation with interface for future database integration
- **Session Management**: Express sessions with PostgreSQL session store
- **Development**: Hot module replacement via Vite integration

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Two main tables (orders and order_items) with proper foreign key relationships
- **Migrations**: Drizzle Kit for schema management and migrations
- **Current Implementation**: Memory-based storage with database schema ready for migration

### Authentication and Authorization
- **Current State**: No authentication implemented
- **Session Infrastructure**: PostgreSQL session store configured but not actively used
- **Future Ready**: Session management dependencies installed for future authentication features

### Real-time Communication
- **WebSocket Server**: Integrated with HTTP server for live order updates
- **Client Management**: Set-based connection tracking for broadcasting
- **Update Strategy**: Automatic cache invalidation on order status changes
- **Fallback**: Polling every 30 seconds as backup to WebSocket updates

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless driver for database connectivity
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-kit**: Database schema management and migration tools
- **express**: Web application framework for API server
- **ws**: WebSocket library for real-time communication

### Frontend UI Dependencies
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **@tanstack/react-query**: Server state management and caching
- **react-hook-form**: Form handling with validation
- **@hookform/resolvers**: Form validation resolvers
- **wouter**: Lightweight routing library
- **tailwindcss**: Utility-first CSS framework

### Development and Build Tools
- **vite**: Fast build tool and development server
- **@vitejs/plugin-react**: React support for Vite
- **tsx**: TypeScript execution environment
- **esbuild**: Fast JavaScript bundler for production builds
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Development environment integration

### Validation and Utilities
- **zod**: TypeScript-first schema validation
- **drizzle-zod**: Integration between Drizzle and Zod for schema validation
- **date-fns**: Modern date utility library
- **class-variance-authority**: Utility for managing CSS class variants
- **clsx**: Utility for constructing className strings conditionally