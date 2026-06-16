# RentEase (Spring Boot Backend + React Frontend)

RentEase is a rental property management system with a Spring Boot API and a React frontend.

## Tech Stack

- Backend: Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA, MySQL
- Frontend: React (Vite)

## Backend Setup

1. Configure DB in [src/main/resources/application.properties](src/main/resources/application.properties):
   - `spring.datasource.url`
   - `spring.datasource.username`
   - `spring.datasource.password`
2. Start backend on `http://localhost:8080`
   - `mvn spring-boot:run`

## Frontend Setup

1. Open `frontend` folder:
   - `cd frontend`
2. Install packages:
   - `npm install`
3. Optional API override (default is `http://localhost:8080`):
   - Create `frontend/.env` with `VITE_API_BASE_URL=http://localhost:8080`
4. Start frontend on `http://localhost:3000`:
   - `npm run dev`

## Implemented Frontend Flows

- Register/Login with JWT
- Role-aware dashboard (`OWNER`, `TENANT`)
- Browse available properties
- Owner property listing and availability toggle
- Tenant booking requests
- Owner booking approval/rejection
- Tenant document metadata upload + document listing by booking ID
- Owner payment scheduling
- Tenant payment marking + payment history

## Main API Endpoints Used

- Auth: `/api/auth/register`, `/api/auth/login`
- Properties: `/api/properties/available`, `/api/properties`, `/api/properties/mine`, `/api/properties/{id}/availability`
- Bookings: `/api/bookings`, `/api/bookings/tenant`, `/api/bookings/owner`, `/api/bookings/{id}/status`
- Documents: `/api/documents`, `/api/documents/booking/{bookingId}`
- Payments: `/api/payments/schedule`, `/api/payments/{id}/pay`, `/api/payments/tenant`, `/api/payments/owner`
