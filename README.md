# Hospital Information Management System (HIMS)

A full-stack Hospital Information Management System developed as part of the CodeShape Software Solutions 48-Hour Technical Assignment.

The application provides a connected hospital workflow covering patient registration, appointment booking, consultation, inpatient admission, bed allocation, billing, payments and discharge.

## Live Application

- **Frontend:** https://hims-iota.vercel.app
- **Backend:** https://hims-backend-vprg.onrender.com
- **API Base URL:** https://hims-backend-vprg.onrender.com/api
- **Health Check:** https://hims-backend-vprg.onrender.com/api/health
- **GitHub:** https://github.com/Satyam-here15/hims

## Features

### Authentication and Role-Based Access

- Secure login and logout.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected frontend routes and backend APIs.
- Role-based access for Admin, Reception, Doctor and Billing.
- Login rate limiting.

### Patient Management

- Register, view, search and update patients.
- Automatically generated unique UHID.
- Personal, medical and emergency contact information.
- Patient appointment, admission, billing and discharge history.

### Doctor Management

- Doctor registration and profile management.
- Department, specialization and availability management.
- Consultation fees and appointment duration.
- Linking doctor profiles with doctor login accounts.

### Appointment Management

- Patient appointment booking.
- Doctor availability and time-slot selection.
- Duplicate booking prevention.
- Appointment status tracking: Booked, Confirmed, Checked-in, Completed and Cancelled.

### Consultation

- Assigned appointments for doctors.
- Symptoms, diagnosis, clinical notes and advice.
- Prescription items.
- Appointment completion after consultation.

### Admission and Bed Management

- Inpatient admission with attending doctor and admission reason.
- Ward, room and bed management.
- Bed status tracking: Available, Occupied, Cleaning and Maintenance.
- Prevention of occupied bed allocation.
- Active admission tracking.

### Billing and Payments

- Itemized patient bills.
- Consultation, room, procedure, laboratory, pharmacy and other charges.
- Subtotal, discount and grand total calculation.
- Payment recording and outstanding balance tracking.
- Payment statuses: Unpaid, Partially Paid and Paid.
- Billing summary and searchable patient bill records.

### Discharge

- Discharge diagnosis, summary, advice and follow-up.
- Final bill and outstanding balance verification.
- Discharge prevention while payment remains outstanding.
- Automatic admission status update and bed release after successful discharge.

### Dashboard and Reports

- Total registered patients.
- Today's appointments.
- Occupied and available beds.
- Active admissions.
- Pending payment dues.
- Role-appropriate dashboard information.
- Searchable and filterable billing records serving as a basic financial report.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | Zod |
| Security | Helmet, CORS, Express Rate Limit |
| Version Control | Git, GitHub |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Availability Monitoring | UptimeRobot |

## Project Structure

- `frontend/` — React frontend application.
  - `src/api/` — API integration.
  - `src/components/` — Reusable UI components.
  - `src/context/` — Authentication context.
  - `src/hooks/` — Custom React hooks.
  - `src/layouts/` — Application layouts.
  - `src/pages/` — Module pages.
  - `src/routes/` — Application routing and route protection.
  - `src/utils/` — Utility functions.
- `backend/` — Express backend application.
  - `config/` — Database configuration.
  - `controllers/` — Business logic.
  - `middleware/` — Authentication, authorization, validation and error handling.
  - `models/` — Mongoose database schemas.
  - `routes/` — API route definitions.
  - `validators/` — Request validation schemas.
  - `scripts/` — Database seed and setup scripts.
  - `utils/` — Backend utility functions.
  - `app.js` — Express application configuration.
  - `server.js` — Server entry point.

## Local Installation and Setup

### Prerequisites

- Node.js 24.x
- npm
- Git
- MongoDB Atlas account or a MongoDB replica-set deployment supporting transactions.

### 1. Clone the Repository

```bash
git clone https://github.com/Satyam-here15/hims.git
cd hims
```

### 2. Backend Setup

```bash
cd backend
npm ci
```

Create a `.env` file using `backend/.env.example` as a reference.

Configure the required environment variables.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_jwt_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173

SEED_ADMIN_PASSWORD=your_demo_admin_password
SEED_RECEPTION_PASSWORD=your_demo_reception_password
SEED_DOCTOR_PASSWORD=your_demo_doctor_password
SEED_BILLING_PASSWORD=your_demo_billing_password
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Create demo user accounts:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

Backend URL: http://localhost:5000

### 3. Frontend Setup

Open another terminal from the project root.

```bash
cd frontend
npm ci
```

Create a `.env` file using `frontend/.env.example`.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

## Environment Variables

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| NODE_ENV | Application environment |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used for signing authentication tokens |
| JWT_EXPIRES_IN | Authentication token expiry |
| CLIENT_URL | Allowed frontend origin for CORS |
| SEED_ADMIN_PASSWORD | Demo Admin password |
| SEED_RECEPTION_PASSWORD | Demo Reception password |
| SEED_DOCTOR_PASSWORD | Demo Doctor password |
| SEED_BILLING_PASSWORD | Demo Billing password |
| VITE_API_URL | Frontend API base URL |

Actual environment files and private credentials must not be committed to GitHub.

## Demo Credentials

The following accounts are intended exclusively for assignment evaluation.

| Role | Email | Password |
|---|---|---|
| Admin | admin@hims.demo | Admin123! |
| Reception | reception@hims.demo | Reception123! |
| Doctor | doctor@hims.demo | Doctor123! |
| Billing | billing@hims.demo | Billing123! |

For a fresh local installation, configure the corresponding seed password variables before running the seed script.

## Database Design

The application uses MongoDB with Mongoose schemas representing the following entities:

| Entity | Purpose |
|---|---|
| User | Staff accounts, authentication and roles |
| Patient | Patient demographics, UHID and medical information |
| Doctor | Doctor profiles, departments and availability |
| Appointment | Patient and doctor appointment records |
| Consultation | Clinical notes, diagnosis and prescriptions |
| Bed | Ward, room, bed number and availability status |
| Admission | Inpatient admission and bed allocation |
| Bill | Itemized charges, totals and payment status |
| Payment | Patient bill payment records |
| Discharge | Discharge summary and final admission information |

Database references connect the patient journey across modules. Unique indexes and database transactions are used where appropriate to maintain data integrity.

## Database Seed and Demo Data

Run `npm run seed` inside the backend directory to create the four demo staff accounts.

For a fresh database:

1. Log in as Admin.
2. Register a demo doctor with availability.
3. Link the doctor profile to the seeded Doctor account.
4. Create a ward, room and available bed.
5. Register a fictional patient.
6. Complete the appointment-to-discharge workflow.

The deployed application uses demonstration records. No real patient information is intended to be stored.

## End-to-End Workflow

1. Register a patient and verify the generated UHID.
2. Book an appointment with an available doctor.
3. Confirm the appointment and mark the patient as Checked-in.
4. Record consultation details and complete the appointment.
5. Admit the patient and allocate an available bed.
6. Verify that the allocated bed becomes Occupied.
7. Create an itemized bill and add room and other charges.
8. Attempt discharge while payment is outstanding and verify that discharge is blocked.
9. Record the remaining payment and verify that the balance becomes zero.
10. Complete discharge with diagnosis, summary, advice and follow-up.
11. Verify that the admission becomes Discharged and the bed becomes Available.
12. Review the patient's complete history.

## Deployment

### Backend — Render

- Connect the GitHub repository.
- Select the main branch.
- Set the root directory to `backend`.
- Set the build command to `npm ci`.
- Set the start command to `npm start`.
- Configure MongoDB, JWT and other backend environment variables.
- Set `NODE_ENV` to `production`.
- Set `CLIENT_URL` to the deployed frontend origin.
- Deploy and verify the `/api/health` endpoint.

### Frontend — Vercel

- Import the GitHub repository.
- Select Vite as the framework.
- Set the root directory to `frontend`.
- Set the build command to `npm run build`.
- Set the output directory to `dist`.
- Configure `VITE_API_URL` with the deployed backend API URL.
- Deploy the application.

The frontend includes a Vercel rewrite configuration to support React Router navigation and page refreshes.

### Availability Monitoring

UptimeRobot monitors the backend health endpoint at five-minute intervals to detect availability issues and reduce idle cold starts.

## API Documentation

See [API.md](API.md) for the API endpoints, HTTP methods and required user roles.

## Testing

Frontend linting and production build:

```bash
cd frontend
npm run lint
npm run build
```

Manual functional testing covers authentication, patient registration, appointment booking, consultation, admission, bed allocation, billing, payment and discharge.

## Security and Data Integrity

- Passwords are hashed before storage.
- Authentication tokens protect private APIs.
- Backend middleware enforces role-based authorization.
- Request validation is implemented using Zod.
- Environment variables are used for private credentials.
- Login requests are rate-limited.
- Duplicate appointment slots and occupied bed allocations are restricted.
- Outstanding payments prevent discharge.
- Database transactions maintain consistency for connected operations.

## Known Limitations

- This application is an MVP developed for a time-limited technical assignment.
- Nurse and Lab user roles are not implemented.
- No real payment gateway is integrated.
- Billing reports are limited to summary values and searchable or filterable records.
- Discharge with outstanding dues is not permitted; an Admin override is not implemented.
- Free-tier hosting may experience cold starts, restarts or service limitations.
- Appointment overlap checks are not fully serialized against concurrent doctor schedule changes.
- Testing is primarily manual; comprehensive automated testing is outside the implemented scope.
- The application is not intended for production clinical use.

## AI Assistance and Third-Party Disclosure

ChatGPT was used as an AI coding assistant during development, including project planning, code generation, debugging, deployment guidance and documentation.

The project also uses the open-source libraries and third-party hosting, database and monitoring services listed in the technology stack.

## Disclaimer

This application is developed solely for technical evaluation and demonstration. It must not be used for actual patient care or clinical decision-making.

## Author

GitHub: https://github.com/Satyam-here15