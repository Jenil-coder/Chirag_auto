# Technical Architecture Document

# Chirag Auto Adviser

---

# 1. Technical Stack

## Architecture Style

**Architecture Pattern:** Modular Monolith (Phase 1)

**Future Upgrade Path:** Microservices

### Why Modular Monolith?

* Faster development
* Easier maintenance
* Lower hosting cost
* Clear module boundaries
* Can later split into microservices

Modules:

* Authentication
* User Management
* Motor Management
* Insurance Management
* Reports
* Notifications
* Audit System

---

# Frontend

## Framework

### Next.js (Latest Stable)

**Why Selected**

* Production ready
* Excellent performance
* SEO support
* Server-side rendering
* Large ecosystem
* Enterprise adoption

**Responsibility**

* UI rendering
* Routing
* Dashboard pages
* Forms
* Report screens

---

## UI Library

### Material UI (MUI)

**Why Selected**

* Enterprise dashboard components
* Accessibility support
* Responsive design
* Fast development

**Responsibility**

* Tables
* Forms
* Dialogs
* Navigation
* Dashboard layouts

---

## State Management

### Zustand

**Why Selected**

* Lightweight
* Easy to maintain
* Minimal boilerplate

**Responsibility**

* User state
* Auth state
* Global settings
* Filters

---

## Form Handling

### React Hook Form

**Why Selected**

* High performance
* Minimal re-renders
* Easy integration

**Responsibility**

* Data entry forms
* Vehicle forms
* Insurance forms
* User forms

---

## Validation

### Zod

**Why Selected**

* Type-safe validation
* Shared frontend/backend schemas

**Responsibility**

* Request validation
* Form validation
* API payload validation

---

## Data Fetching

### TanStack Query (React Query)

**Why Selected**

* Caching
* Auto refresh
* Optimistic updates

**Responsibility**

* API communication
* Server state management
* Data synchronization

---

# Backend

## Language

### TypeScript

**Why Selected**

* Strong typing
* Shared types with frontend
* Better maintainability

---

## Framework

### NestJS

**Why Selected**

* Enterprise architecture
* Modular structure
* Dependency injection
* Scalable

**Responsibility**

* Business logic
* Authentication
* Database interaction
* Reporting services

---

## API Architecture

### REST API

Versioning:

```text
/api/v1/
```

Example:

```text
/api/v1/users
/api/v1/vehicles
/api/v1/policies
```

Benefits:

* Easy integration
* Clear documentation
* Predictable endpoints

---

# Database

## Database Engine

### PostgreSQL

**Why Selected**

* ACID compliant
* Reliable
* Scalable
* Excellent relational support

---

## ORM

### Prisma ORM

**Why Selected**

* Type safety
* Migration support
* Developer productivity

**Responsibility**

* Database access
* Schema migrations
* Query abstraction

---

# Authentication

## Method

### Email + Password

### Future

* Google Login
* Microsoft Login
* OTP Login

---

## Session Strategy

### JWT Access Token

Expiry:

```text
15 Minutes
```

### Refresh Token

Expiry:

```text
30 Days
```

Stored:

```text
HTTP Only Cookie
```

---

# Storage

## File Storage

### AWS S3

Stores:

* PDFs
* Reports
* Uploaded documents
* Certificates

---

## Document Storage Strategy

```text
Database:
Document Metadata

S3:
Actual Files
```

---

# Reporting

## PDF Generation

### PDFKit

Used for:

* Reports
* Certificates
* Government forms

---

## Excel Export

### ExcelJS

Used for:

* Vehicle reports
* Insurance reports
* Audit exports

---

# Deployment

## Frontend Hosting

### Vercel

Responsibilities:

* Next.js hosting
* CDN
* SSL

---

## Backend Hosting

### AWS ECS / AWS App Runner

Responsibilities:

* API hosting
* Background jobs

---

## Database Hosting

### AWS RDS PostgreSQL

Responsibilities:

* Managed database
* Backups
* Scaling

---

# Monitoring

## Logging

### Winston

Stores:

* API logs
* Error logs
* Security logs

---

## Error Tracking

### Sentry

Tracks:

* Frontend errors
* Backend errors
* Performance issues

---

# 2. File & Folder Structure

## Root Structure

```text
chirag-auto-adviser/

├── apps/
│   ├── frontend/
│   └── backend/
│
├── packages/
│   ├── shared-types/
│   ├── shared-validation/
│   ├── shared-utils/
│
├── docs/
├── scripts/
├── infrastructure/
└── README.md
```

---

# Frontend Structure

```text
frontend/

src/

├── app/
├── modules/
│
├── components/
│
├── layouts/
│
├── services/
│
├── hooks/
│
├── stores/
│
├── schemas/
│
├── utils/
│
├── constants/
│
├── types/
│
└── assets/
```

### Modules Folder

```text
modules/

├── auth/
├── users/
├── motor/
├── insurance/
├── reports/
├── notifications/
└── audit/
```

---

# Backend Structure

```text
backend/

src/

├── modules/
│
├── common/
│
├── database/
│
├── config/
│
├── jobs/
│
├── queues/
│
├── storage/
│
├── reports/
│
├── audit/
│
└── main.ts
```

---

## Module Structure

```text
motor/

├── controllers/
├── services/
├── repositories/
├── dto/
├── entities/
├── validators/
└── interfaces/
```

---

# Naming Conventions

### Files

```text
vehicle.service.ts
vehicle.controller.ts
vehicle.repository.ts
```

### Database Tables

```text
snake_case
```

Example:

```text
vehicle_records
insurance_policies
```

---

# 3. Database Schema

# Users

---

## users

### Purpose

System users

### Fields

```text
id
first_name
last_name
email
password_hash
phone
role_id
status
created_at
updated_at
```

Relationship:

```text
Many Users → One Role
```

---

## roles

```text
id
name
description
```

---

## permissions

```text
id
name
module
action
```

---

## role_permissions

```text
role_id
permission_id
```

---

# Motor Module

## vehicles

```text
id
vehicle_number
owner_name
vehicle_type
chassis_number
engine_number
registration_date
created_by
created_at
updated_at
```

Relationship:

```text
One Vehicle → Many Tax Records
One Vehicle → Many Insurance Policies
```

---

## vehicle_tax_records

```text
id
vehicle_id
tax_amount
tax_from
tax_to
status
```

---

## vehicle_fitness_records

```text
id
vehicle_id
fitness_number
valid_from
valid_to
status
```

---

## vehicle_permits

```text
id
vehicle_id
permit_number
permit_type
valid_from
valid_to
```

---

## vehicle_national_permits

```text
id
vehicle_id
permit_number
states
valid_from
valid_to
```

---

## vehicle_history

```text
id
vehicle_id
event_type
description
created_at
created_by
```

---

# Insurance Module

## insurance_companies

```text
id
company_name
contact_person
phone
email
address
```

---

## insurance_policies

```text
id
vehicle_id
insurance_company_id
policy_number
policy_start
policy_end
premium_amount
status
```

---

## insurance_renewals

```text
id
policy_id
renewal_date
renewal_amount
renewed_by
```

---

## premium_details

```text
id
policy_id
base_premium
gst
discount
final_amount
```

---

# Reporting

## generated_reports

```text
id
report_name
report_type
generated_by
file_path
generated_at
```

---

# Forms

## generated_forms

```text
id
form_name
form_type
vehicle_id
generated_by
file_path
generated_at
```

---

# Notifications

## notifications

```text
id
user_id
title
message
type
is_read
created_at
```

---

## renewal_alerts

```text
id
vehicle_id
alert_type
alert_date
status
```

---

# Audit System

## activity_logs

```text
id
user_id
module
action
record_id
ip_address
created_at
```

---

## change_logs

```text
id
table_name
record_id
field_name
old_value
new_value
changed_by
changed_at
```

---

# Relationship Summary

```text
Role
 └── Users

User
 ├── Vehicles
 ├── Reports
 ├── Forms
 └── Logs

Vehicle
 ├── Tax Records
 ├── Fitness Records
 ├── Permits
 ├── National Permits
 ├── History
 └── Insurance Policies

Insurance Policy
 ├── Premium Details
 └── Renewals
```

---

# 4. Role & Permission Architecture

| Permission       | Admin | Manager | Operator | Viewer |
| ---------------- | ----- | ------- | -------- | ------ |
| Create Vehicles  | Yes   | Yes     | Yes      | No     |
| Edit Vehicles    | Yes   | Yes     | Yes      | No     |
| Delete Vehicles  | Yes   | Yes     | No       | No     |
| View Vehicles    | Yes   | Yes     | Yes      | Yes    |
| Create Insurance | Yes   | Yes     | Yes      | No     |
| Edit Insurance   | Yes   | Yes     | Yes      | No     |
| Delete Insurance | Yes   | Yes     | No       | No     |
| View Insurance   | Yes   | Yes     | Yes      | Yes    |
| Generate Reports | Yes   | Yes     | Yes      | Yes    |
| Export Excel     | Yes   | Yes     | Yes      | No     |
| Generate Forms   | Yes   | Yes     | Yes      | No     |
| User Management  | Yes   | No      | No       | No     |
| Role Management  | Yes   | No      | No       | No     |
| Audit Access     | Yes   | Yes     | No       | No     |
| System Settings  | Yes   | No      | No       | No     |

---

# 5. API Architecture

Base URL

```text
/api/v1
```

---

## Authentication

### Login

```http
POST /auth/login
```

Request

```json
{
  "email":"admin@test.com",
  "password":"password"
}
```

Response

```json
{
  "accessToken":"jwt",
  "user":{}
}
```

---

## Users

### Create User

```http
POST /users
```

### Get Users

```http
GET /users
```

### Update User

```http
PUT /users/:id
```

### Delete User

```http
DELETE /users/:id
```

---

## Motor

### Vehicles

```http
POST /vehicles
GET /vehicles
GET /vehicles/:id
PUT /vehicles/:id
DELETE /vehicles/:id
```

### Tax Records

```http
POST /vehicles/:id/tax
GET /vehicles/:id/tax
```

### Fitness

```http
POST /vehicles/:id/fitness
GET /vehicles/:id/fitness
```

### Permits

```http
POST /vehicles/:id/permits
GET /vehicles/:id/permits
```

---

## Insurance

### Policies

```http
POST /policies
GET /policies
GET /policies/:id
PUT /policies/:id
```

### Renewals

```http
POST /policies/:id/renewals
GET /policies/:id/renewals
```

---

## Reports

```http
POST /reports/generate
GET /reports
GET /reports/:id/download
```

---

## Forms

```http
POST /forms/generate
GET /forms
GET /forms/:id/download
```

---

## Audit

```http
GET /audit/activity
GET /audit/changes
```

---

# 6. Audit & Activity Tracking Architecture

Every business table contains:

```text
created_by
created_at
updated_by
updated_at
```

When changes occur:

1. Read old record
2. Compare values
3. Save changed fields
4. Create change log entry

Example

```text
Field:
premium_amount

Old:
12000

New:
15000
```

Stored in:

```text
change_logs
```

Retrieval:

```text
Vehicle Details
→ Audit Tab
→ Change History
```

---

# 7. Environment & Configuration Notes

```env
NODE_ENV=

DATABASE_URL=

JWT_SECRET=
JWT_REFRESH_SECRET=

AWS_ACCESS_KEY=
AWS_SECRET_KEY=
AWS_REGION=
AWS_BUCKET=

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=

SENTRY_DSN=

FRONTEND_URL=
BACKEND_URL=

REPORT_STORAGE_PATH=
```

Never hardcode:

* Database credentials
* JWT secrets
* AWS keys
* SMTP credentials
* API secrets

---

# 8. Security Architecture

## Authentication Flow

```text
Login
↓
Verify Password
↓
Generate JWT
↓
Generate Refresh Token
↓
Return Session
```

---

## Password Storage

Algorithm:

```text
Argon2
```

Never store plain passwords.

---

## Session Security

* HTTP Only Cookies
* Secure Cookies
* SameSite Strict
* Token Rotation

---

## Authorization

```text
Role Based Access Control (RBAC)
```

Every endpoint:

```text
Authentication
+
Permission Check
```

---

## API Protection

* Rate Limiting
* CORS
* Helmet Security Headers
* Request Validation

---

## Input Validation

Validate:

* Body
* Params
* Query

Using:

```text
Zod
```

---

## Audit Logging

Track:

* Login
* Logout
* Record Creation
* Record Updates
* Record Deletion
* Report Downloads

---

# 9. Reporting Architecture

## Supported Outputs

### PDF

* Vehicle Reports
* Insurance Reports
* Audit Reports
* Certificates

### Excel

* Bulk Data Export
* Analytics Export

### Government Forms

* Auto-filled templates
* Dynamic data injection

---

## Generation Flow

```text
User Request
      ↓
API Request
      ↓
Fetch Database Data
      ↓
Generate Document
      ↓
Upload To S3
      ↓
Store Metadata
      ↓
Return Download URL
```

---

## Storage Strategy

Database:

```text
Metadata
```

S3:

```text
Generated Files
```

Retention:

```text
12 Months
```

Configurable later.

---

# 10. Scalability & Future Expansion

The architecture supports future modules without structural changes.

## License Management

New module:

```text
modules/license
```

Tables:

```text
licenses
license_renewals
```

---

## Permit Tracking

Extend:

```text
vehicle_permits
```

or create:

```text
permit_tracking
```

---

## Customer CRM

New module:

```text
customers
customer_interactions
customer_documents
```

---

## Payment Collection

New module:

```text
payments
payment_receipts
payment_transactions
```

---

## SMS Notifications

Provider Examples:

* Twilio
* MSG91

New service:

```text
notification_service
```

---

## WhatsApp Notifications

Provider Examples:

* Meta WhatsApp Business API
* Interakt

---

## Mobile App

Frontend Expansion:

```text
React Native
```

Reuse:

```text
Same REST APIs
Same Authentication
Same Database
```

---

# Final Architecture Principles

1. Modular Domain-Based Structure
2. PostgreSQL as Single Source of Truth
3. NestJS + Next.js Full TypeScript Stack
4. RBAC Permission System
5. Complete Audit Trail
6. S3-Based Document Storage
7. REST API Versioning
8. Scalable Reporting Engine
9. Enterprise Security Standards
10. Future-Ready Expansion Without Re-Architecture

This architecture is sufficiently detailed for AI coding agents and development teams to build Chirag Auto Adviser consistently without conflicting technical decisions.
