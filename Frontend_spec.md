# CHIRAG AUTO ADVISER

# FRONTEND SPECIFICATION DOCUMENT (FSD)

Version: 1.0

Purpose:
This document defines the complete frontend design system, UI architecture, interaction patterns, component standards, and API integration mapping for Chirag Auto Adviser.

The objective is to ensure every AI design agent and AI coding agent produces consistent, enterprise-grade interfaces without making arbitrary design decisions.

---

# 1. DESIGN PHILOSOPHY

## Visual Personality

The application should feel:

* Professional
* Enterprise-grade
* Reliable
* Fast
* Minimal
* Data-first
* Trustworthy

Users should feel:

* In control
* Efficient
* Productive
* Confident

Inspired by:

* Salesforce
* HubSpot
* Zoho CRM
* Stripe Dashboard
* Linear
* ERPNext

---

## UX Goals

### Speed

Users should complete tasks with minimal clicks.

### Clarity

Every action should be obvious.

### Consistency

Same actions behave the same everywhere.

### Visibility

Important information is always visible.

### Predictability

Users never wonder what happens next.

---

## Design Principles

1. Data First
2. Minimal Cognitive Load
3. Progressive Disclosure
4. Consistent Patterns
5. Accessibility First
6. Mobile Responsive
7. Fast Feedback

---

## Interaction Principles

* Hover feedback everywhere
* Loading feedback everywhere
* Confirmation before destructive actions
* Inline validation preferred
* Never block user unnecessarily
* Use optimistic UI where possible

---

# 2. COLOR PALETTE

# LIGHT MODE

## Primary

Primary Blue
#2563EB

Used for:

* Primary actions
* Active navigation
* Links

Primary Hover
#1D4ED8

Primary Active
#1E40AF

---

## Secondary

Slate Gray
#64748B

Secondary actions

---

## Accent

Teal
#14B8A6

Highlights
KPIs
Charts

---

## Success

Green
#16A34A

Success Hover
#15803D

Success Background
#DCFCE7

---

## Warning

Amber
#D97706

Warning Background
#FEF3C7

---

## Error

Red
#DC2626

Error Background
#FEE2E2

---

## Information

Sky Blue
#0284C7

Info Background
#E0F2FE

---

## Backgrounds

App Background
#F8FAFC

Content Background
#FFFFFF

Sidebar Background
#0F172A

Header Background
#FFFFFF

---

## Surface Colors

Surface Default
#FFFFFF

Surface Elevated
#FFFFFF

Surface Hover
#F1F5F9

---

## Borders

Light Border
#E2E8F0

Medium Border
#CBD5E1

Strong Border
#94A3B8

---

## Text

Primary Text
#0F172A

Secondary Text
#475569

Muted Text
#64748B

Disabled Text
#94A3B8

Inverse Text
#FFFFFF

---

# DARK MODE

Background
#020617

Surface
#0F172A

Surface Elevated
#1E293B

Primary
#3B82F6

Success
#22C55E

Warning
#F59E0B

Error
#EF4444

Text Primary
#F8FAFC

Text Secondary
#CBD5E1

Border
#334155

---

# 3. TYPOGRAPHY SYSTEM

## Primary Font

Inter

Weights:

400 Regular
500 Medium
600 SemiBold
700 Bold

---

## Secondary Font

Plus Jakarta Sans

Used for marketing sections

---

## Monospace

JetBrains Mono

Used for:

* IDs
* Reference numbers
* Logs

---

## Typography Scale

Page Title
32px
700

Section Title
24px
600

Card Title
18px
600

Table Header
14px
600

Body Text
14px
400

Small Text
12px
400

Label
13px
500

Helper Text
12px
400

Button Text
14px
600

Navigation Text
14px
500

---

# 4. LAYOUT SYSTEM

## Max Width

1600px

---

## Sidebar

Expanded:
280px

Collapsed:
72px

---

## Header

Height:
72px

---

## Content Padding

Desktop:
32px

Tablet:
24px

Mobile:
16px

---

## Grid System

12 Columns

Gap:
24px

---

## Cards

Padding:
24px

Border Radius:
12px

---

## Forms

Two-column layout on desktop

Single-column on mobile

Field Gap:
16px

---

## Tables

Full width

Sticky header

Horizontal scroll on mobile

---

# 5. SPACING SYSTEM

XS = 4px

SM = 8px

MD = 16px

LG = 24px

XL = 32px

XXL = 48px

Usage:

4px
Micro spacing

8px
Icon spacing

16px
Inputs and labels

24px
Cards

32px
Sections

48px
Page groups

---

# 6. COMPONENT LIBRARY

## BUTTONS

Height

Small
36px

Medium
44px

Large
52px

Radius
10px

---

### Primary

Background:
#2563EB

Text:
White

---

### Secondary

Background:
#E2E8F0

Text:
#0F172A

---

### Outline

Transparent

1px Border

---

### Ghost

Transparent

No border

---

### Danger

Background:
#DC2626

Text:
White

---

## Button States

Hover:
5% Darker

Active:
10% Darker

Disabled:
50% Opacity

Loading:
Spinner Left

---

## INPUTS

Height:
44px

Radius:
10px

Border:
1px solid #CBD5E1

Focus:
2px Blue Ring

---

Types:

Text

Number

Date

Search

Dropdown

Multi Select

Textarea

---

Validation

Success Border:
Green

Error Border:
Red

Disabled:
Gray Background

---

## CARDS

Dashboard Card

KPI value

Icon

Trend

---

Summary Card

Statistics

---

Detail Card

Record information

---

## TABLES

Header Height:
48px

Row Height:
52px

Hover:
#F8FAFC

Alternating Rows:
Optional

Sorting:
Arrow indicators

Pagination:
Bottom right

Rows:
10
25
50
100

---

## MODALS

Small:
400px

Medium:
600px

Large:
900px

XL:
1200px

Buttons:
Bottom Right

---

## TOASTS

Top Right

Auto Close:
5 Seconds

Types:

Success

Error

Warning

Info

---

## BADGES

Active:
Green

Due Soon:
Amber

Expired:
Red

Draft:
Gray

Deleted:
Slate

---

# 7. NAVIGATION SPECIFICATION

## SIDEBAR

Structure

Dashboard

Motor Management

Insurance Management

User Management

Settings

---

Expanded

Icon + Label

---

Collapsed

Icon Only

Tooltip Required

---

Active State

Blue Background

Blue Indicator Bar

---

Hover

Light Highlight

---

## TOPBAR

Contains:

Search

Notifications

Breadcrumbs

Profile Menu

Theme Toggle

---

# 8. DASHBOARD SPECIFICATION

Layout

Row 1:

4 KPI Cards

* Total Vehicles
* Active Policies
* Due Renewals
* Revenue

---

Row 2

Revenue Chart

Renewal Chart

---

Row 3

Recent Activity

Upcoming Renewals

---

Row 4

Quick Actions

Create Vehicle

Add Policy

Generate Report

Create User

---

# 9. MOTOR MODULE

## Vehicle List

Components

Search

Filters

Table

Bulk Actions

Export

---

Actions

View

Edit

Delete

Renew

---

Empty State

Illustration

CTA:
Create Vehicle

---

Loading

Skeleton Table

---

## Vehicle Detail

Sections

Basic Information

Insurance Information

Renewal Information

History

Documents

Activity Timeline

---

## Vehicle Create

Multi-Step Form

Step 1:
Vehicle

Step 2:
Owner

Step 3:
Insurance

Step 4:
Review

---

## Vehicle Edit

Pre-filled form

Autosave optional

---

## Renewals

Table

Status badges

Renew action

---

## Reports

Filters

Date Range

Export PDF

Export Excel

Charts

---

# 10. INSURANCE MODULE

## Insurance List

Search

Filters

Status

Expiry

Provider

---

Table Actions

View

Edit

Renew

Delete

---

## Insurance Detail

Policy Overview

Coverage

Premium

Claims

History

---

## Insurance Create

Policy Form

Document Upload

Validation

---

## Insurance Renewals

Upcoming

Expired

Completed

---

## Insurance Reports

Premium Reports

Renewal Reports

Provider Reports

---

# 11. USER MANAGEMENT

## User List

Table

Search

Role Filter

Status Filter

---

Actions

View

Edit

Deactivate

Delete

Reset Password

---

## Create User

Name

Email

Phone

Role

Status

---

## Role Management

Permissions Matrix

Role Editor

---

## Activity Logs

Table

Timestamp

Action

User

Entity

IP

---

# 12. RESPONSIVE DESIGN

## Desktop

1440+

Full Layout

---

## Laptop

1024-1439

Compact Layout

---

## Tablet

768-1023

Collapsed Sidebar

---

## Mobile

0-767

Bottom Navigation

Drawer Menu

Single Column Layout

---

# 13. EMPTY STATES

## No Vehicles

Message

"No vehicles found"

CTA

Add Vehicle

---

## No Insurance

"No insurance records available"

CTA

Create Policy

---

## No Reports

"No reports generated yet"

CTA

Generate Report

---

## No Search Results

"No matching records"

CTA

Clear Filters

---

# 14. LOADING STATES

Dashboard

KPI Skeletons

Chart Skeletons

Table Skeletons

---

Forms

Field Skeletons

Button Loading

---

Tables

10 Placeholder Rows

---

# 15. ERROR STATES

## Failed Request

Inline Alert

Retry Button

---

## Validation Error

Inline Below Field

---

## Permission Error

403 Screen

Contact Administrator

---

## Network Error

Full Page Banner

Retry Option

---

# 16. API & INTEGRATION MAPPING

## Authentication

Screen:
Login

Endpoint:
POST /api/auth/login

Send:

email
password

Receive:

token
user
permissions

Loading:
Button Spinner

Error:
Inline Alert

---

## Dashboard

GET /api/dashboard

Receive:

KPIs

Revenue

Renewals

Activities

---

## Vehicles

GET /api/vehicles

GET /api/vehicles/{id}

POST /api/vehicles

PUT /api/vehicles/{id}

DELETE /api/vehicles/{id}

---

## Vehicle Renewals

GET /api/vehicles/renewals

POST /api/vehicles/{id}/renew

---

## Insurance

GET /api/insurance

GET /api/insurance/{id}

POST /api/insurance

PUT /api/insurance/{id}

DELETE /api/insurance/{id}

---

## Reports

GET /api/reports

POST /api/reports/generate

GET /api/reports/download/{id}

---

## Users

GET /api/users

GET /api/users/{id}

POST /api/users

PUT /api/users/{id}

DELETE /api/users/{id}

---

## Activity Logs

GET /api/activity-logs

---

Frontend Standards

Every API Call Must Have

Loading State

Error State

Empty State

Success State

---

# 17. ACCESSIBILITY STANDARDS

Keyboard Navigation

Tab Order Required

---

Focus States

Visible Blue Focus Ring

---

Contrast

WCAG AA Minimum

4.5:1

---

Screen Readers

ARIA Labels

Semantic HTML

---

Forms

Labels Required

Error Descriptions Linked

---

# 18. DESIGN SYSTEM RULES

1. Use approved color palette only.

2. Use approved typography only.

3. Use approved spacing scale only.

4. Never create custom button styles.

5. Always use shared components.

6. Every page requires loading state.

7. Every page requires empty state.

8. Every page requires error state.

9. Forms must use standard validation patterns.

10. Tables must use standard pagination.

11. Use consistent card radius (12px).

12. Use consistent input radius (10px).

13. Maintain responsive behavior.

14. Never introduce new colors without design review.

15. Never introduce new typography styles without design review.

16. Reuse layouts before creating new layouts.

17. Use skeleton loaders instead of spinners whenever possible.

18. All actions must provide user feedback.

19. Destructive actions require confirmation.

20. Accessibility is mandatory, not optional.

END OF FRONTEND SPECIFICATION DOCUMENT
