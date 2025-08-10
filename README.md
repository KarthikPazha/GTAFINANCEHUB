# GTA FinHub Monorepo

This monorepo contains a Spring Boot microservices backend and a Vite + React (TypeScript) frontend.

- Backend (Java 17, Spring Boot 3):
  - api-gateway (Spring Cloud Gateway, port 8080)
  - auth-service (JWT issuing, port 8081)
  - accounts-service (port 8082)
  - transactions-service (port 8083)
  - loans-service (port 8084)
  - common-lib (shared DTOs & utilities)

- Frontend:
  - Vite + React + TS at `frontend/gta-banking-portal` (port 3000)

## Quick Start

- Frontend: see frontend/README.md
- Backend: see backend/README.md

## Development URLs
- Gateway API: http://localhost:8080/api
- Frontend: http://localhost:3000
