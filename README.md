# University Journey Planner

### Project README, Setup Instructions, Architecture & Demonstration Guide

**Project:** University Journey Planner\
**Pilot Institution:** Enugu State University of Science and Technology
(ESUT), Nigeria\
**Target Academic Session:** 2027/2028\
**Current Reference Dataset:** 2026/2027\
**Live Application:** https://university-journey-planner.vercel.app\
**GitHub Repository:**
https://github.com/DMN-Security/university-journey-planner\
**Developer:** Dozie Dominion for Team Amplify

------------------------------------------------------------------------

## 1. Project Overview

University Journey Planner is a web-based platform designed to help
prospective and current university students understand, organise, and
plan their academic journey.

University information is often scattered across departmental offices,
faculty notices, institutional portals, and informal communication
channels. This can make it difficult for students to understand the
requirements, costs, procedures, and academic expectations associated
with their university experience.

University Journey Planner addresses this problem by bringing important
academic and administrative information into one accessible platform.

The initial pilot focuses on ESUT, with Computer Science students in 100
Level as the starting dataset.

### Core objectives

-   Make university information easier to access and understand.
-   Help students plan academic requirements and expenses.
-   Provide structured registration procedures and checklists.
-   Reduce uncertainty around university processes.
-   Establish a scalable information platform that can support multiple
    programmes, faculties, and universities.

## 2. Key Features

### Academic Roadmap

-   Displays available courses by semester.
-   Shows course codes, titles, and credit units.
-   Provides available course-topic outlines.
-   Organises academic information by institution, programme, level, and
    session.

### Fee Planner

-   Displays individually itemised fees.
-   Groups fees into understandable categories.
-   Shows payment instructions where available.
-   Distinguishes initial-planning fees from later-stage charges.
-   Allows registered students to track fees as Paid or Outstanding.

**Important:** Student payment statuses are personal records, not
official university payment confirmations.

### Registration Guide

-   Organises registration into numbered steps.
-   Supports requirements and student checklists.
-   Provides a framework for deadlines, venues, instructions, and
    external links.
-   Keeps unverified information unpublished until it has been reviewed.

### Student Dashboard

-   Displays the student's selected university, programme, academic
    level, and session.
-   Provides an overview of personal fee-tracking progress.
-   Gives authenticated students access to their personal planning
    information.

### Authentication

-   Student registration and login.
-   Email confirmation.
-   Password recovery and reset.
-   Protected dashboard access.
-   Student profile onboarding.

<!-- ## 3. Technology Stack

  Component              Technology
  ---------------------- --------------------------
  Frontend framework     Next.js 16
  Programming language   TypeScript
  Styling                Tailwind CSS
  Database               Supabase PostgreSQL
  Authentication         Supabase Auth
  Database security      Row Level Security (RLS)
  Hosting                Vercel
  Version control        Git and GitHub

The application uses Next.js with Supabase rather than a separate
standalone backend service. -->

<!-- ## 3. System Architecture

The application follows a modular web architecture.

``` text
                 STUDENTS / VISITORS
                         |
                         v
                NEXT.JS WEB APPLICATION
                 (Vercel Deployment)
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
     Academic        Fee Planner    Registration
     Roadmap          & Tracking       Guide
          |              |              |
          +--------------+--------------+
                         |
                         v
                  SUPABASE SERVICES
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
       PostgreSQL     Supabase Auth   Row Level
       Database                       Security
          |
          v
    Institutional Data
    Student Profiles
    Academic Records
    Fee Records
    Registration Data
    Student Progress
```

### Architecture explanation

**Frontend:** Next.js renders the public pages and authenticated student
experiences.

**Database:** Supabase PostgreSQL stores institutional information,
academic records, fee information, registration procedures, and
student-specific progress.

**Authentication:** Supabase Auth manages account registration, email
confirmation, login, and password recovery.

**Access control:** Row Level Security restricts access to
student-specific records. Public institutional information is exposed
according to publication rules.

**Deployment:** Vercel hosts the production application, while GitHub
stores the source code.

## 5. Database Structure

The database is organised into functional areas.

  -----------------------------------------------------------------------
  Area                                Main tables
  ----------------------------------- -----------------------------------
  Institutions                        universities, faculties,
                                      departments, programmes

  Academic sessions                   academic_sessions, academic_levels

  Academics                           programme_sessions, semesters,
                                      courses, course_offerings,
                                      course_topics

  Fees                                fee_catalogue, session_fees,
                                      payment_instructions

  Student fee tracking                student_fee_status

  Registration                        procedures, session_procedures,
                                      procedure_steps,
                                      procedure_requirements

  Student progress                    student_profiles,
                                      student_checklist_status

  Administration                      user_roles, audit_logs

  Change tracking                     academic_change_log, fee_change_log
  -----------------------------------------------------------------------

The structure supports expansion beyond the initial ESUT Computer
Science pilot.

## 6. Installation and Setup Instructions

### Prerequisites

Install the following:

-   Node.js (compatible with the project's Next.js requirements).
-   npm.
-   Git.
-   A Supabase account.
-   A GitHub account.

### Step 1: Clone the repository

``` bash
git clone https://github.com/DMN-Security/university-journey-planner.git
```

Navigate into the project directory:

``` bash
cd university-journey-planner
```

### Step 2: Install dependencies

``` bash
npm install
```

### Step 3: Configure environment variables

Create a file named `.env.local` in the project root.

Add:

``` env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the corresponding values from your
Supabase project.

**Security note:** Never commit `.env.local` or expose Supabase
service-role keys in browser-side code.

### Step 4: Start the development server

``` bash
npm run dev
```

Open:

``` text
http://localhost:3000
```

### Step 5: Build for production

``` bash
npm run build
```

### Step 6: Run the production build locally

``` bash
npm run start
```

The production application will be available at:

``` text
http://localhost:3000
``` -->

## 3. Academic Data and Information Reliability

The initial dataset uses available 2026/2027 ESUT information as a
reference for planning towards the 2027/2028 academic session.

The platform does not represent those reference amounts or academic
records as confirmed 2027/2028 information.

Information should be displayed with its applicable academic session and
appropriate verification status.

The platform is designed to distinguish:

-   Published and available information.
-   Information awaiting confirmation.
-   Estimated information.
-   Unannounced information.
-   Historical academic-session records.

Unverified registration information remains unpublished until reviewed.

<!-- ## 4. Security and Privacy Considerations

Security has been incorporated into the application's database and
authentication design.

Implemented measures include:

-   Supabase authentication.
-   Row Level Security on public database tables.
-   Student-specific access restrictions.
-   Validation of student profile and fee-tracking relationships.
-   Restricted database write permissions.
-   Protection of administrative roles and audit records.
-   No exposure of service-role credentials in the frontend.

The application does not process university payments or store payment
receipts.

Students maintain their own physical receipts.

**Student reminder:** Keep all your receipts safe after every payment.

Security testing and review should continue as the application expands. -->

<!-- ## 5. Demonstration Guide

The following sequence can be used when presenting the project to
judges.

### Demonstration 1: Homepage

Open:

https://university-journey-planner.vercel.app

Explain:

-   The problem the platform addresses.
-   Its purpose and target users.
-   The initial ESUT pilot.

### Demonstration 2: Academic Roadmap

Navigate to `/academics`.

Show:

-   Available Computer Science courses.
-   First and second semester organisation.
-   Course codes and credit units.
-   Available course topics.

Explain how students can understand their academic workload in one
place.

### Demonstration 3: Fee Planner

Navigate to `/fees`.

Show:

-   Itemised fee categories.
-   Available payment instructions.
-   The 2026/2027 reference-data disclaimer.
-   Initial-planning and later-stage fee sections.

Explain that the platform helps students plan expenses without
collecting payments. -->

<!-- ### Demonstration 4: Student Account

Register or log in with a demonstration account.

Show:

-   Student profile onboarding.
-   University and programme selection.
-   Academic level and session selection.

### Demonstration 5: Personal Dashboard

Navigate to `/dashboard`.

Show:

-   Student academic profile.
-   Personal fee-tracking progress.
-   Dashboard access restrictions.

Explain that personal payment statuses are student-reported and are not
university confirmation.

### Demonstration 6: Registration Guide

Navigate to `/registration`.

Explain that the platform supports structured registration steps and
checklists. The current pilot guide is intentionally unpublished while
its information awaits confirmation.

This demonstrates the platform's approach to avoiding the publication of
unverified institutional instructions. -->

## 4. Current MVP Scope

The current MVP includes:

-   Public homepage.
-   Academic Roadmap.
-   Fee Planner.
-   Student registration and authentication.
-   Student onboarding.
-   Personal dashboard.
-   Personal fee-status tracking.
-   Registration guide and checklist framework.
-   Supabase database and access-control configuration.
-   Live deployment.

The initial academic dataset contains 17 course offerings across two
semesters, representing 33 credit units in the supplied 2026/2027
reference data.

The Fee Planner contains 22 initial-planning fee items and 7 later-stage
items.

## 5. Future Development Roadmap

### Phase 1: Pilot validation

-   Review and verify ESUT academic information.
-   Confirm registration procedures and requirements.
-   Review fee information with appropriate institutional sources.

### Phase 2: Expanded academic coverage

-   Add more departments and programmes.
-   Expand coverage across academic levels.
-   Improve academic timelines and course information.

### Phase 3: Institutional content management

-   Introduce controlled content-management workflows.
-   Support authorised institutional administrators.
-   Maintain change histories and verification records.

### Phase 4: Multi-university expansion

-   Support additional Nigerian universities.
-   Adapt the platform to institution-specific academic structures.
-   Build a scalable university information network.

## 6. Project Links

**Live Application:**\
https://university-journey-planner.vercel.app

**GitHub Repository:**\
https://github.com/DMN-Security/university-journey-planner

------------------------------------------------------------------------

## Project Vision

University Journey Planner aims to make university life more predictable
by helping students understand what lies ahead, prepare for academic and
administrative requirements, and organise their university journey with
greater confidence.

**Know what's ahead. Plan your university journey with clarity.**
