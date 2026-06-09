# Security & Access Document

# Chirag Auto Adviser

Version: 1.0
Status: Approved Security Specification

---

# 1. Authentication Method

## Authentication Strategy

The application shall use:

### Primary Authentication

* Username or Email + Password

### Multi-Factor Authentication (MFA)

Mandatory for:

* Admin
* Manager

Optional for:

* Operator
* Viewer

Supported MFA Methods:

* Email OTP
* Authenticator App (TOTP)

Reasoning:

The platform contains customer information, vehicle records, insurance records, and business reports. MFA significantly reduces unauthorized access risk for privileged accounts.

---

## Password Requirements

Passwords must:

* Minimum 8 characters
* At least 1 uppercase letter
* At least 1 lowercase letter
* At least 1 number
* At least 1 special character

Examples:

Valid:

* Secure@123
* Admin#2026

Invalid:

* password
* 12345678

---

## Password Storage

Passwords shall never be stored in plain text.

Required:

* Argon2id hashing
* Unique salt per password

Stored:

* Password Hash
* Salt

Never store:

* Plain Password
* Reversible Encryption

---

## Session Management

After successful login:

System creates secure session.

Session contains:

* User ID
* Role
* Login Time
* Session Token
* Device Information

---

## Session Timeout Rules

Idle Timeout:

* 30 minutes inactivity

Maximum Session Duration:

* 12 hours

After expiration:

* Force logout
* Require re-authentication

---

## Remember Me

Allowed:

* Maximum 14 days

Requirements:

* Secure token
* Device-bound token
* Revocable

Password change invalidates all remembered sessions.

---

## Password Reset Process

User requests reset.

System:

1. Generate secure reset token
2. Email reset link
3. Link expires after 30 minutes
4. Single-use token

After reset:

* Force logout from all devices
* Create audit log entry

---

## Account Lockout Policy

Trigger:

* 5 failed login attempts within 15 minutes

Action:

* Lock account for 30 minutes

Admin may manually unlock.

Audit log required.

---

## Logout Behavior

Logout must:

* Destroy session token
* Revoke refresh token
* Clear cookies
* Create logout audit event

---

# 2. User Roles & Permissions

Roles:

1. Admin
2. Manager
3. Operator
4. Viewer

---

## Admin

### Can See

* All records
* All users
* All reports
* All audit logs

### Can Create

* Vehicle records
* Insurance records
* Users
* Reports
* Forms

### Can Edit

* Any record
* Any user
* Permissions

### Can Delete

* Soft delete records
* Disable users

### Can Export

* All data

### Audit Access

* Full access

---

## Manager

### Can See

* All operational records
* Team activity

### Can Create

* Vehicle records
* Insurance records
* Renewals

### Can Edit

* Operational records

### Can Delete

* Request deletion only

### Can Export

* Operational reports

### Audit Access

* Limited audit reports

---

## Operator

### Can See

* Assigned records
* Self-created records

### Can Create

* Vehicle records
* Insurance records

### Can Edit

* Assigned records
* Own records

### Can Delete

* No

### Can Export

* Assigned reports only

### Audit Access

* No

---

## Viewer

### Can See

* Read-only records
* Reports

### Can Create

* No

### Can Edit

* No

### Can Delete

* No

### Can Export

* Read-only reports

### Audit Access

* No

---

## Permission Matrix

| Function         | Admin | Manager | Operator | Viewer    |
| ---------------- | ----- | ------- | -------- | --------- |
| Dashboard        | Yes   | Yes     | Yes      | Yes       |
| Vehicles View    | Yes   | Yes     | Assigned | Read Only |
| Vehicles Create  | Yes   | Yes     | Yes      | No        |
| Vehicles Edit    | Yes   | Yes     | Assigned | No        |
| Vehicles Delete  | Yes   | Request | No       | No        |
| Insurance View   | Yes   | Yes     | Assigned | Read Only |
| Insurance Create | Yes   | Yes     | Yes      | No        |
| Insurance Edit   | Yes   | Yes     | Assigned | No        |
| Insurance Delete | Yes   | Request | No       | No        |
| Reports View     | Yes   | Yes     | Yes      | Yes       |
| Reports Export   | Yes   | Yes     | Limited  | Limited   |
| Forms Generate   | Yes   | Yes     | Yes      | No        |
| User Management  | Yes   | No      | No       | No        |
| Audit Logs       | Yes   | Limited | No       | No        |
| Settings         | Yes   | No      | No       | No        |

---

# 3. Module-Level Access Rules

## Dashboard

Admin:

* Full access

Manager:

* Full operational view

Operator:

* Assigned workload view

Viewer:

* Read-only dashboards

---

# Motor Management

## Entries

Admin:

* Full

Manager:

* Full

Operator:

* Assigned / Own

Viewer:

* Read-only

---

## Renewals

Admin:

* Full

Manager:

* Full

Operator:

* Assigned

Viewer:

* Read-only

---

## Reports

Admin:

* Full

Manager:

* Full

Operator:

* Limited

Viewer:

* Read-only

---

## Forms

Admin:

* Generate
* Print

Manager:

* Generate
* Print

Operator:

* Generate
* Print

Viewer:

* No

---

## Labels

Admin:

* Generate

Manager:

* Generate

Operator:

* Generate

Viewer:

* No

---

## History

Admin:

* Full history

Manager:

* Team history

Operator:

* Own history

Viewer:

* None

---

# Insurance Management

Policies:

* Same access model as Motor Management

Renewals:

* Same access model

Reports:

* Same access model

---

# User Management

Admin only.

Includes:

* Users
* Roles
* Permissions
* Account Status
* Password Resets

---

# Activity Logs

Admin:

* Full

Manager:

* Team level

Others:

* No access

---

# 4. Record Ownership & Data Visibility Rules

Each record stores:

* Created By
* Created Date
* Updated By
* Updated Date

---

## Admin

Can see:

* All records

---

## Manager

Can see:

* All operational records

Cannot see:

* Security configuration

---

## Operator

Can see:

* Assigned records
* Self-created records

Cannot see:

* Unrelated records

---

## Viewer

Can view records only.

Cannot modify.

---

## Deleted Records

Deleted records remain:

* Hidden from standard views
* Visible to Admin

Soft delete required.

---

# 5. Audit Logging Rules

Every critical action creates audit entry.

---

## Store

* Event ID
* User ID
* Username
* Role
* Timestamp
* IP Address
* Device
* Action
* Module
* Record ID
* Previous Value
* New Value
* Status

---

## Actions Logged

### Authentication

* Login Success
* Login Failure
* Logout
* Password Reset

### User Management

* User Created
* User Updated
* User Disabled
* Role Changed

### Record Management

* Create
* Update
* Delete
* Restore

### Reports

* Generated
* Downloaded
* Printed

### Forms

* Generated
* Printed

---

## Retention

Audit Logs:

* Minimum 7 years

Deletion prohibited.

---

## Visibility

Admin:

* Full

Manager:

* Limited

Others:

* None

---

# 6. Data Modification Rules

## Create

Admin:

* Allowed

Manager:

* Allowed

Operator:

* Allowed

Viewer:

* Blocked

---

## Edit

Admin:

* Any record

Manager:

* Operational records

Operator:

* Assigned records

Viewer:

* Blocked

---

## Delete

Permanent deletion prohibited.

Soft delete only.

Admin:

* Allowed

Manager:

* Request only

Operator:

* Blocked

Viewer:

* Blocked

---

## Restore

Admin only.

Restore creates audit event.

---

# 7. Error Handling

## Invalid Login

Message:

"Invalid username, email, or password."

---

## Incorrect Password

Message:

"Invalid username, email, or password."

---

## Session Expired

Message:

"Your session has expired. Please login again."

---

## Unauthorized Access

Message:

"You do not have permission to access this resource."

---

## Record Not Found

Message:

"The requested record could not be found."

---

## Duplicate Vehicle Number

Message:

"A vehicle record with this vehicle number already exists."

---

## Duplicate Policy Number

Message:

"A policy with this number already exists."

---

## Report Generation Failure

Message:

"Report generation failed. Please try again."

---

## PDF Generation Failure

Message:

"Unable to generate PDF. Please try again."

---

## Network Failure

Message:

"Network connection lost. Please check your internet connection."

---

## Server Failure

Message:

"An unexpected server error occurred. Please try again later."

---

## Database Failure

Message:

"Service is temporarily unavailable. Please try again later."

Internal details must never be exposed.

---

# 8. Edge Cases

## Empty Form Submission

Behavior:

* Block submission
* Highlight required fields

---

## Required Fields Missing

Behavior:

* Show validation errors

---

## User Refreshes During Save

Behavior:

* Warn user before refresh

---

## Same Record Open In Multiple Tabs

Behavior:

* Detect stale version
* Show conflict warning

---

## Slow Internet

Behavior:

* Show loading indicator

---

## Browser Crash During Save

Behavior:

* Recover draft if available

---

## Duplicate Submit Clicks

Behavior:

* Disable submit button after first click

---

## Session Expires During Form Entry

Behavior:

* Preserve draft
* Request login

---

## Accessing Deleted Record

Behavior:

* Show record unavailable message

---

## Vehicle Without Insurance

Behavior:

* Allow record
* Mark insurance missing

---

## Insurance Without Vehicle

Behavior:

* Reject creation

---

## Missing Renewal Data

Behavior:

* Flag record
* Show warning

---

# 9. Security Controls

## Password Security

* Argon2id hashing
* Complexity enforcement
* Password expiration optional

---

## Data Encryption

In Transit:

* TLS 1.3

At Rest:

* AES-256

---

## Session Security

* Secure Cookies
* HttpOnly
* SameSite=Strict

---

## Access Control

Role-Based Access Control (RBAC)

Deny by default.

---

## Input Validation

Validate:

* Length
* Format
* Required fields
* Business rules

---

## File Upload Security

Allowed:

* PDF
* JPG
* PNG

Blocked:

* EXE
* BAT
* JS
* SH

Virus scan required.

---

## Export Security

Every export logged.

Large exports monitored.

---

## Audit Protection

Audit records immutable.

No editing permitted.

---

## Brute Force Protection

Rate limiting.

Account lockout.

IP monitoring.

---

## Rate Limiting

Login:

* 5 attempts / 15 minutes

API:

* Configurable limits

---

## Account Lockout

5 failures.

30-minute lock.

Admin override allowed.

---

# 10. Incident Handling

## Unauthorized Access

Detection:

* Permission violation event

Alert:

* Security log

Recovery:

* Access blocked

---

## Suspicious Login

Detection:

* New device
* New location

Action:

* MFA challenge

---

## Multiple Failed Logins

Detection:

* Failed attempt threshold

Action:

* Lock account

Notify:

* User and Admin

---

## Audit Log Modification Attempt

Detection:

* Integrity check failure

Action:

* Critical alert

Investigation required.

---

## Data Export Abuse

Detection:

* Excessive exports

Action:

* Alert Admin

Temporary suspension possible.

---

## Mass Record Deletion

Detection:

* Threshold exceeded

Action:

* Freeze deletion rights

Notify Admin immediately.

---

# 11. Security Principles

## Least Privilege

Users receive minimum access required.

---

## Deny By Default

Everything denied unless explicitly granted.

---

## Audit Everything

Critical actions must be logged.

---

## Never Trust User Input

Validate and sanitize all input.

---

## Soft Delete Critical Records

Business records remain recoverable.

---

## Secure By Design

Security considered before implementation.

---

## Separation Of Duties

No single user should control all critical operations.

---

## Data Confidentiality

Sensitive data accessible only to authorized users.

---

## Data Integrity

Prevent unauthorized modifications.

---

## Accountability

Every action must be traceable to a specific user.

---

# Security Success Criteria

The system is considered compliant when:

* All access is role-controlled
* All critical actions are logged
* Unauthorized access is blocked
* Deleted records are recoverable
* Sensitive data is protected
* MFA protects privileged accounts
* Audit logs are immutable
* Security incidents are detectable and traceable
