# HIMS API Documentation

## Base URLs

Production:

```text
https://hims-backend-vprg.onrender.com/api
```

Local:

```text
http://localhost:5000/api
```

## Authentication

The API uses JWT Bearer authentication.

For protected endpoints, include the following HTTP headers:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

The access token is obtained from the login endpoint.

## Role Abbreviations

| Abbreviation | Role |
|---|---|
| A | Admin |
| R | Reception |
| D | Doctor |
| B | Billing |
| All | All authenticated roles |
| Public | Authentication not required |

## 1. Health and Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /health | Public | Check API and database health |
| POST | /auth/login | Public | Authenticate a staff user |
| GET | /auth/me | All | Get current user information |
| POST | /auth/logout | All | Log out and invalidate the session |
| GET | /auth/admin-check | A | Verify Admin authorization |

### Example Login Request

```json
{
  "email": "admin@hims.demo",
  "password": "Admin123!"
}
```

### Example Login Response

```json
{
  "success": true,
  "message": "Login successful",
  "token": "YOUR_ACCESS_TOKEN",
  "user": {
    "_id": "USER_ID",
    "name": "Hospital Administrator",
    "email": "admin@hims.demo",
    "role": "Admin"
  }
}
```

## 2. Patients

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /patients | A, R, D | List and search patients |
| POST | /patients | A, R | Register a patient |
| GET | /patients/:id | A, R, D | Get patient details |
| PATCH | /patients/:id | A, R | Update patient details |
| GET | /patients/:id/history | A, R, D | Get patient history |

### Example Patient Registration

```json
{
  "name": "Demo Patient",
  "dateOfBirth": "1998-05-15",
  "gender": "Male",
  "phone": "9000000010",
  "email": "patient@example.com",
  "bloodGroup": "O+",
  "address": "Demo Address",
  "emergencyContact": {
    "name": "Demo Contact",
    "phone": "9000000011",
    "relationship": "Brother"
  }
}
```

The UHID is generated automatically by the backend.

## 3. Doctors

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /doctors | A, R, D | List doctors |
| POST | /doctors | A | Register a doctor |
| GET | /doctors/:id | A, R, D | Get doctor details |
| PATCH | /doctors/:id | A | Update doctor details |
| GET | /doctors/available-users | A | List eligible doctor login accounts |

## 4. Appointments

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /appointments | A, R, D | List appointments |
| GET | /appointments/slots | A, R | Get available appointment slots |
| POST | /appointments | A, R | Book an appointment |
| PATCH | /appointments/:id/status | A, R | Update appointment status |

### Example Available Slots Request

```http
GET /appointments/slots?doctor=DOCTOR_ID&date=2026-12-18
```

### Example Appointment Request

```json
{
  "patient": "PATIENT_ID",
  "doctor": "DOCTOR_ID",
  "date": "2026-12-18",
  "startTime": "10:00",
  "reason": "Routine checkup"
}
```

Use a future date and a valid available doctor slot.

### Example Status Update

```json
{
  "status": "Confirmed"
}
```

Supported appointment statuses:

- Booked
- Confirmed
- Checked-in
- Completed
- Cancelled

Completion is handled through the consultation workflow.

## 5. Consultations

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /consultations | A, D | List consultations |
| POST | /consultations | A, D | Record consultation and complete appointment |

### Example Consultation Request

```json
{
  "appointment": "APPOINTMENT_ID",
  "symptoms": "Demo symptoms",
  "diagnosis": "Demo diagnosis",
  "notes": "Demonstration consultation notes",
  "advice": "Demo follow-up advice",
  "prescription": []
}
```

The appointment must be Checked-in before consultation completion.

## 6. Wards and Beds

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /beds | A, R | List beds |
| POST | /beds | A | Create a bed |
| PATCH | /beds/:id/status | A, R | Update bed status |

Bed statuses:

- Available
- Occupied
- Cleaning
- Maintenance

## 7. Admissions

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /admissions | A, R, D | List admissions |
| POST | /admissions | A, R | Admit a patient and allocate a bed |

Admission creation requires valid patient, doctor and available bed records.

## 8. Billing and Payments

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /billing/admissions | A, B | List billable admissions |
| GET | /billing | A, B | List patient bills |
| POST | /billing | A, B | Create a patient bill |
| GET | /billing/:id | A, B | Get bill details |
| POST | /billing/:id/items | A, B | Add a bill item |
| PATCH | /billing/:id/discount | A, B | Update bill discount |
| POST | /billing/:id/payments | A, B | Record a payment |

Payment statuses:

- Unpaid
- Partially Paid
- Paid

The backend maintains bill totals, payments and outstanding balances. Finalized bills cannot be modified through the normal billing workflow.

## 9. Discharge

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /discharges/candidates | A, R | List active discharge candidates |
| GET | /discharges | A, R | List completed discharges |
| POST | /discharges | A, R | Complete patient discharge |

### Example Discharge Request

```json
{
  "admission": "ADMISSION_ID",
  "diagnosis": "Demo final diagnosis",
  "summary": "Demonstration discharge summary",
  "advice": "Demo discharge advice",
  "followUp": "Follow-up after seven days"
}
```

Discharge requires an active admission and a fully paid bill with zero outstanding balance.

Successful discharge updates the admission status and releases the allocated bed.

## 10. Dashboard

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /dashboard | All | Retrieve role-appropriate dashboard statistics |

Dashboard information includes patient counts, today's appointments, bed occupancy, active admissions and pending dues, subject to role permissions.

## HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request or validation failure |
| 401 | Authentication required or invalid token |
| 403 | Insufficient role permissions |
| 404 | Resource not found |
| 409 | Conflict or invalid resource state |
| 429 | Too many requests |
| 500 | Internal server error |
| 503 | Service or database unavailable |

## Error Response Format

```json
{
  "success": false,
  "message": "Description of the error"
}
```

## API Testing Instructions

1. Send a POST request to `/auth/login` using a demo account.
2. Copy the returned authentication token.
3. Include the token as a Bearer token in protected requests.
4. Use actual MongoDB resource IDs in place of example IDs.
5. Follow the connected patient workflow when creating appointments, consultations, admissions, bills and discharges.
6. Test restricted endpoints with different roles to verify authorization.

All request payloads are subject to the validation schemas defined in `backend/validators/`.