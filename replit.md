# IT Help Desk System

## Overview

This is a full-stack IT Help Desk System built for managing support tickets and IT assets. The application allows users to create support requests, enables technicians to work on assigned tickets, and provides administrators with full system management capabilities. The system is designed as a role-based application with three user types: regular users, technicians, and administrators.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built using React with TypeScript and follows a modern component-based architecture:

- **Framework**: React 18 with TypeScript for type safety and modern React features
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: TailwindCSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Build Tool**: Vite for fast development and optimized production builds

The frontend implements a protected route system with role-based access control, ensuring users only see features appropriate to their permission level.

### Backend Architecture
The server-side application uses Node.js with Express in a RESTful API design:

- **Runtime**: Node.js with TypeScript for type safety
- **Framework**: Express.js for HTTP server and middleware
- **Database**: SQLite with better-sqlite3 for embedded, file-based persistence
- **ORM**: Drizzle ORM configured for PostgreSQL (with migration support)
- **Authentication**: JWT tokens stored in httpOnly cookies for security
- **Password Security**: bcrypt for password hashing
- **Session Management**: Cookie-based authentication with CORS support

The API follows REST conventions with dedicated route handlers for each resource type (auth, users, demands, work, PCs).

### Database Design
The system uses a relational database schema with the following core entities:

- **Users**: Stores user accounts with role-based permissions (user, tech, admin)
- **Demands**: Support tickets with status tracking (new, assigned, fixed)
- **PCs**: IT assets with user assignment tracking
- **Work**: Represents the relationship between technicians and assigned demands

The database supports both SQLite (via better-sqlite3) and PostgreSQL (via Drizzle ORM), with migration scripts for schema management.

### Authentication & Authorization
Security is implemented through a multi-layered approach:

- **JWT Authentication**: Stateless tokens containing user identity and role information
- **httpOnly Cookies**: Secure token storage preventing XSS attacks
- **Role-Based Access Control**: Three-tier permission system (user/tech/admin)
- **Route Protection**: Both frontend and backend route guards based on user roles
- **Password Security**: bcrypt hashing with salt rounds for secure credential storage

### Development & Deployment
The application is designed for Replit deployment with development-friendly features:

- **Single Repository**: Monorepo structure with shared types between client and server
- **Development Server**: Vite dev server with HMR and Express API proxy
- **Production Build**: Static file serving through Express in production
- **Environment Configuration**: Environment-based configuration for database and JWT secrets
- **Error Handling**: Comprehensive error boundaries and API error responses

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless driver for database connectivity
- **better-sqlite3**: High-performance SQLite database driver for local development
- **drizzle-kit**: Database migration and schema management toolkit
- **bcrypt**: Password hashing library for secure authentication
- **jsonwebtoken**: JWT token generation and verification
- **cookie-parser**: Express middleware for cookie handling
- **cors**: Cross-origin resource sharing configuration

### Frontend UI Dependencies
- **@radix-ui/***: Comprehensive set of accessible UI primitives (dialog, dropdown, select, etc.)
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React router
- **react-hook-form**: Performant form library with validation
- **@hookform/resolvers**: Form validation resolvers
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for component styling
- **clsx**: Conditional className utility

### Development & Build Tools
- **vite**: Fast build tool and development server
- **@vitejs/plugin-react**: React support for Vite
- **typescript**: Type safety and enhanced developer experience
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Fast JavaScript bundler for production builds
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for Replit
- **@replit/vite-plugin-cartographer**: Replit-specific development tools

### Database & ORM
- **drizzle-orm**: Type-safe SQL ORM with migration support
- **connect-pg-simple**: PostgreSQL session store (for potential session management)

The application requires no external API services and is designed to be self-contained, making it ideal for deployment on platforms like Replit where simplicity and reliability are prioritized.