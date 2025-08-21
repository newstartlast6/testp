# Overview

MarketPlan AI is a content strategy generation platform that analyzes websites to create targeted social media marketing campaigns. The application scrapes website content, analyzes key business elements using AI, and generates comprehensive 7-day content plans optimized for LinkedIn, Twitter, and Reddit. Built with a React frontend and Express backend, it provides an intuitive interface for businesses to automate their content marketing strategy.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built with React and TypeScript, using Vite as the build tool and bundler. The UI framework leverages shadcn/ui components built on top of Radix UI primitives, providing a consistent design system with Tailwind CSS for styling. State management is handled through React Query for server state and React hooks for local state. The routing system uses Wouter for lightweight client-side navigation.

## Backend Architecture
The server follows a RESTful API design using Express.js with TypeScript. The architecture implements a service-oriented pattern with separate modules for website analysis and content generation. The backend uses middleware for request logging and error handling, with proper separation of concerns between routing, business logic, and data access layers.

## Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes three main entities: users for authentication, website analyses for storing scraped content insights, and content plans for generated marketing campaigns. Currently implements in-memory storage for development with a clean interface that can be swapped for database persistence.

## AI Integration
Content analysis and generation are powered by OpenAI's GPT models. The website analyzer extracts and processes webpage content to identify keywords, pain points, and user personas. The content generator creates platform-specific posts tailored to each social media channel's format and audience expectations.

## Authentication & Session Management
The application includes user authentication infrastructure with password-based login and session management using connect-pg-simple for production-ready session storage.

# External Dependencies

## Core Technologies
- **React & TypeScript**: Frontend framework with type safety
- **Vite**: Build tool and development server with HMR support
- **Express.js**: Backend web framework
- **Drizzle ORM**: Type-safe database operations
- **PostgreSQL**: Primary database (via @neondatabase/serverless for cloud deployment)

## UI Framework
- **shadcn/ui**: Component library built on Radix UI primitives
- **Radix UI**: Unstyled, accessible UI components
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

## State Management & Data Fetching
- **TanStack React Query**: Server state management and caching
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition

## AI & Web Scraping
- **OpenAI**: GPT models for content analysis and generation
- **Cheerio**: Server-side HTML parsing and web scraping

## Development Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **TSX**: TypeScript execution for development
- **Replit Plugins**: Development environment integration