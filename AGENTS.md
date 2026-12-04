# Speak Up — Project Architecture & AI Development Guidelines

**Document:** AGENTS.md  
**Version:** Architecture Baseline v1.0  
**Status:** Approved baseline; detailed implementation decisions may be documented later.  
**Purpose:** Keep human and AI contributors aligned on Speak Up's product scope, architecture, boundaries, and engineering conventions.

---

## 1. Project Vision

Speak Up is a course-agnostic online learning platform focused on structured learning, practice, assignments, teacher feedback, progress tracking, and learning sessions.

The initial course is **Spoken English**. The architecture should allow future courses—**Public Speaking** and **Workplace & Interview**—without redesigning core platform concepts.

## 2. Product Scope

### MVP — Build first
- Authentication and user profiles
- Student and teacher roles
- Courses, course curriculum, modules and lessons
- Batches and teacher assignment
- Student enrollment, access dates, expiry and manual extension
- Lesson availability and sequential progression/locking
- Assignments and student video submissions
- Teacher reviews and comments
- Backend-managed progress and unlocking
- Student dashboard and My Batch experience
- Timetable
- Basic in-app notifications
- Teacher dashboard and management workflows

### Later iterations
- Doubt Corner
- Activities
- Batch group/community
- Progress graphs and summaries
- Attendance tracking
- Expiry reminders
- Student performance summaries

### Explicitly deferred unless separately approved
- Custom video-conferencing infrastructure
- Breakout rooms
- Custom realtime chat infrastructure
- Payment gateway integration
- Automated certificates
- AI speech evaluation
- Advanced analytics
- Native mobile apps
- Microservices, Kubernetes, Redis, or other infrastructure introduced without a demonstrated need

Do not silently expand the MVP. If a feature falls outside the MVP, identify it as out of scope and ask for approval before implementing it.

## 3. Architecture Baseline

Use a **modular monolith**. Keep the backend organized by business domain, but deploy it as one application initially.

### Technology choices
- Frontend: React + TypeScript + Vite
- UI: Ant Design
- Routing: React Router
- Server/API state: TanStack Query
- Shared client state: Redux Toolkit only where appropriate
- Backend: NestJS + TypeScript
- API: REST, versioned under `/api/v1`
- Database: PostgreSQL
- ORM: Prisma
- Authentication: managed authentication provider (Supabase Auth is the current candidate)
- Media: private object storage for student submissions; teacher lesson video delivery via an external provider initially
- Repository: monorepo initially
- Deployment: separate frontend and backend deployments; managed services and free/low-cost tiers where practical for the initial user base

Treat free tiers as provisional and verify limits, terms, bandwidth, storage, and costs before relying on them.

### High-level architecture

React Web Application → NestJS REST API → PostgreSQL / private object storage / external services.

Managed authentication handles identity. NestJS remains responsible for business rules, authorization, validation, and application workflows. Do not expose database access or business rules directly to the frontend.

## 4. Architecture Boundaries and Rules

1. **Do not change the baseline stack** without explaining the trade-offs and obtaining explicit approval.
2. **No microservices for v1.** Domain modules are boundaries within one backend application.
3. **No premature infrastructure.** Avoid introducing caches, queues, realtime infrastructure, orchestration, or complex abstractions without a concrete requirement.
4. **Backend is authoritative.** Access, enrollment validity, lesson unlocking, progression, permissions, and submission/review state must be enforced by the API.
5. **Frontend is not a security boundary.** Hiding a button or route is not sufficient authorization.
6. **Course-agnostic design.** Do not hardcode Spoken English-specific assumptions into shared platform entities or services when they belong in course configuration or content.
7. **Keep modules cohesive.** Each NestJS domain module owns its business rules and exposes only the services/interfaces other modules need.
8. **Avoid duplicated sources of truth.** Do not maintain overlapping entities or fields for the same concept without an explicit reason.
9. **Do not implement deferred features as part of unrelated work.**
10. **Prefer the simplest maintainable solution** that meets the current requirements.
11. **Do not make destructive database or repository changes** without clearly describing the impact and obtaining approval.
12. **Do not add dependencies casually.** Explain why a package is needed and consider existing stack capabilities first.

## 5. Backend Domain Modules

Expected NestJS modules, introduced as needed:
- AuthModule
- UsersModule
- RolesModule
- CoursesModule
- CourseModulesModule
- BatchesModule
- EnrollmentsModule
- LessonsModule
- AssignmentsModule
- SubmissionsModule
- ReviewsModule
- ProgressModule
- TimetableModule
- NotificationsModule
- AdminModule

Later modules, when approved and in scope:
- AttendanceModule
- DoubtsModule
- ActivitiesModule
- GroupModule
- PaymentsModule

Within each module, use the normal NestJS separation of concerns:
- Controllers: HTTP/API handling
- DTOs: input validation and request shape
- Services: business logic and orchestration
- Persistence: organized Prisma/data-access code
- Tests: business rules and critical behaviors

Avoid needless layers or generic abstractions. Cross-module interactions should use exported services/interfaces rather than reaching into another module's internals.

## 6. Data Model — Conceptual Baseline

This list is a starting point, **not a finalized schema**. Field definitions, cardinalities, constraints, indexes, enums, deletion behavior, and Prisma models will be established in a separate Database Blueprint before schema implementation is treated as final.

### Users and access
- users
- user_profiles
- roles / user_roles (or an equivalent carefully designed role model)

### Course content
- courses
- course_modules
- lessons
- lesson_requirements (if required by the finalized progression model)

### Batches and enrollment
- batches
- enrollments
- batch_teachers (or an equivalent teacher-to-batch assignment)

Avoid maintaining both `batch_members` and `enrollments` as duplicate membership records. Enrollment should normally represent a student's batch membership and access period.

### Assignments and feedback
- assignments
- submissions
- submission_reviews

### Progress
- lesson_progress
- progress_events (if needed for reliable history/auditability)

### Media
- media_assets (metadata only; binary media is stored outside PostgreSQL)

### Future learning features
- live_sessions
- attendance
- doubts
- doubt_responses
- activities
- notifications
- payments / payment_events (when payment integration is approved)

## 7. Enrollment and Batch Access

An enrollment is the student's membership/access record for a batch. It should contain an access start and end date and an appropriate status, finalized in the Database Blueprint.

Expected behavior:
- Teachers can configure batch enrollment durations using preset durations or a custom duration.
- Teachers can extend or end an individual student's access, subject to authorization.
- Expired students cannot access restricted batch learning content.
- Progress and historical submissions remain saved after expiry.
- The UI should explain expired access and provide an appropriate renewal-request path when that feature is implemented.
- Access checks must be enforced server-side.

## 8. Learning Progression

Progression and lesson unlocking are **backend-owned**. The frontend must not determine or grant access on its own.

Proposed lesson states (to be finalized):
- LOCKED
- AVAILABLE
- IN_PROGRESS
- SUBMITTED
- UNDER_REVIEW
- REVIEWED
- COMPLETED

Proposed workflow:
Locked → Available → In progress → Submitted → Under review → Reviewed → Completed → next lesson unlocked (when all configured requirements are satisfied).

The exact completion/unlocking criteria—including any teacher approval, submission requirements, timing rules, and whether watching content is required—must be documented in the progression/business-rules specification before being finalized. Do not scatter progression rules across controllers, frontend components, or unrelated services.

A dedicated ProgressService (or equivalent cohesive service) should own the progression decisions. Candidate operations:
- getStudentProgress
- getLessonAccess
- markLessonStarted
- validateSubmission
- evaluateLessonCompletion
- unlockNextLesson
- getProgressSummary

## 9. Assignment Submission and Media Handling

Student videos must not be stored as binary data in PostgreSQL.

Initial upload flow:
1. Student requests an upload through the frontend.
2. API validates identity, enrollment/access, assignment eligibility, file constraints, and permissions.
3. API issues signed upload details for private object storage.
4. Student uploads directly to storage.
5. Frontend confirms upload with the API.
6. API validates/records media metadata and creates the submission.

Media security:
- Use private storage for student submissions.
- Use time-limited signed URLs when appropriate.
- Validate MIME/type, file size, and access permissions.
- Never trust client filenames or client-provided metadata blindly.
- Restrict access to authorized students and teachers.
- Establish appropriate consent and retention practices for student recordings.

Teacher lesson videos may initially be delivered through an external video provider. Live sessions may initially use an external service such as Google Meet. Abstract provider-specific handling where it prevents unnecessary coupling, but do not create elaborate abstraction frameworks prematurely.

## 10. Authorization and Security

Initial application roles:
- STUDENT
- TEACHER

Additional roles such as ADMIN or ASSISTANT_TEACHER may be added when justified and approved.

Authorization must consider more than role alone. Validate relevant resource relationships, such as:
- Student owns the enrollment/submission/progress being accessed.
- Enrollment is valid and active for restricted content.
- Lesson access/progression requirements are satisfied.
- Teacher is assigned/authorized for the relevant batch or student workflow.

Critical security expectations:
- Validate input DTOs.
- Protect endpoints with authentication and authorization.
- Restrict media access.
- Keep server secrets out of the frontend and source control.
- Apply upload validation and appropriate rate limits.
- Use secure configuration and headers where appropriate.
- Avoid leaking sensitive data through logs or API responses.
- Use database migrations and plan backups as the project matures.

## 11. API Conventions

REST API base path: `/api/v1`.

Candidate endpoint groups:
- `/api/v1/auth`
- `/api/v1/users`
- `/api/v1/courses`
- `/api/v1/courses/:courseId/modules`
- `/api/v1/modules/:moduleId/lessons`
- `/api/v1/batches`
- `/api/v1/batches/:batchId/students`
- `/api/v1/enrollments`
- `/api/v1/lessons`
- `/api/v1/lessons/:lessonId/progress`
- `/api/v1/assignments`
- `/api/v1/assignments/:assignmentId/submissions`
- `/api/v1/submissions`
- `/api/v1/submissions/:submissionId/reviews`
- `/api/v1/progress`
- `/api/v1/timetable`
- `/api/v1/notifications`

Later, when approved:
- `/api/v1/doubts`
- `/api/v1/activities`

Conventions:
- Validate input using DTOs.
- Use consistent HTTP status codes and response formats.
- Use pagination for potentially large collections.
- Protect endpoints and resources with backend authorization.
- Do not expose internal database implementation details unnecessarily.
- Maintain API versioning.

## 12. Frontend Organization

Suggested structure:

```text
frontend/src/
  app/                 # app setup, providers, store
  routes/              # route definitions
  layouts/             # student and teacher layouts
  features/             # feature/domain UI and workflows
    auth/
    home/
    courses/
    batches/
    lessons/
    assignments/
    submissions/
    reviews/
    progress/
    timetable/
    notifications/
  components/
    common/
    ui/
  services/
    api/
    media/
  hooks/
  types/
  utils/
  styles/
```

State conventions:
- TanStack Query: API/server state, fetching, caching, and synchronization.
- Redux Toolkit: only appropriate shared client/application state.
- Component state: local UI state.
- Do not copy every API response into Redux.
- Keep frontend feature organization aligned with domain responsibilities without creating excessive abstractions.

## 13. Testing Priorities

Prioritize tests for business rules and security-sensitive flows:
- Progression and lesson unlocking
- Enrollment expiry and extension
- Student/teacher permissions
- Submission validation and ownership
- Review workflow
- API integration

Critical scenarios:
- A student cannot access a locked lesson.
- A student cannot access another student's submission.
- An expired enrollment cannot access restricted content.
- A teacher cannot review/manage an unauthorized batch.
- Correct completion updates progress and unlocks the next lesson when rules permit.
- Extending enrollment restores permitted access.
- Progress and historical work remain intact after expiry.

Add frontend component tests as appropriate. End-to-end tests can be introduced as workflows stabilize.

## 14. Deployment and Environments

Plan for:
- Local development
- Development/test deployment
- Production deployment

Possible initial deployment choices:
- Frontend: Vercel
- Backend: a suitable low-cost/free-tier-capable hosting provider
- Managed PostgreSQL/auth/storage: evaluate Supabase as a candidate foundation
- Source control and CI/CD: GitHub

These provider choices are candidates and must be checked for current limits, pricing, availability, and suitability before deployment decisions are locked.

Configuration conventions:
- Frontend public configuration only (e.g., `VITE_API_URL` and provider-approved public keys).
- Backend secrets/configuration (e.g., `DATABASE_URL`, storage credentials, server-side auth settings) only in backend environment variables or secure hosting configuration.
- Never commit secrets, tokens, private keys, or production credentials.
- Establish build/test checks and deployment automation incrementally.

## 15. Scalability — Without Premature Complexity

Design for practical growth by:
- Keeping the backend stateless where practical.
- Using PostgreSQL with suitable indexes and pagination.
- Keeping domain modules cohesive.
- Separating media storage from database storage.
- Versioning APIs.
- Using database migrations.
- Centralizing authorization and progression logic.
- Adding monitoring and backups as the deployment matures.

Only when measurable needs arise, consider:
- Multiple backend instances
- Database scaling/tuning or read replicas
- CDN/media optimization
- Selective caching
- Background jobs/workers
- Realtime infrastructure
- More comprehensive monitoring

Do not pre-build these capabilities for hypothetical scale.

## 16. Development Roadmap

### Milestone 0 — Architecture baseline
- Agree on MVP boundaries and stack.
- Finalize detailed database blueprint and key business rules.
- Document auth, progression, enrollment, and media decisions.

### Milestone 1 — Foundation
- Repository and project setup.
- Frontend/backend setup.
- Database and Prisma.
- Authentication and authorization foundation.
- API conventions.
- Basic deployment.

### Milestone 2 — Teacher management
- Courses and curriculum.
- Batches and teacher assignment.
- Student enrollments and access dates.
- Expiry and extension management.

### Milestone 3 — Learning workflow
- Lessons and lesson access.
- Progression/locking.
- Assignments.
- Media upload and submissions.
- Teacher reviews and feedback.
- Progress updates.

### Milestone 4 — Student experience
- Dashboard.
- My Batch and lesson experience.
- Submission workflow.
- Progress view.
- Timetable.
- Profile and basic notifications.

### Milestone 5 — Engagement
- Doubt Corner.
- Activities.
- Group/community.
- Attendance, if approved.

### Milestone 6 — Advanced capabilities
- Practice classrooms.
- Live sessions and recording, as appropriate.
- Payments.
- Certificates.
- Analytics and other approved enhancements.

## 17. Architecture Decision Records (ADRs)

Record material architectural changes as short ADRs. Proposed initial decisions:
- ADR-001: Modular monolith
- ADR-002: React + TypeScript + Vite
- ADR-003: NestJS
- ADR-004: REST API
- ADR-005: PostgreSQL
- ADR-006: Prisma
- ADR-007: Managed authentication
- ADR-008: Course-agnostic core model
- ADR-009: Backend-owned progression
- ADR-010: Private object storage for student media
- ADR-011: External live-video provider initially
- ADR-012: Low-cost/free-tier-first deployment strategy
- ADR-013: No microservices for v1
- ADR-014: REST API versioning

The ADRs are proposals reflecting this baseline. Provider choices, detailed schemas, and unresolved business rules should be finalized separately rather than inferred from this document.

## 18. Instructions for AI Coding Agents

Before making changes:
1. Read this file completely.
2. Inspect the existing code and follow established patterns where they do not conflict with this baseline.
3. Identify the milestone and whether the requested change is in scope.
4. If requirements or business rules are ambiguous, ask before inventing important behavior.
5. Propose a concise implementation plan for non-trivial changes.

While coding:
- Respect the architecture and scope boundaries in this document.
- Keep changes focused on the requested task.
- Do not silently change stack, schema strategy, core architecture, or security assumptions.
- Do not implement deferred features without approval.
- Enforce business rules and authorization on the backend.
- Add/update tests for relevant logic.
- Avoid unnecessary dependencies, abstractions, refactors, and unrelated changes.
- Do not perform destructive operations without approval.

After coding:
- Summarize what changed.
- Identify files changed.
- Report tests/build/lint results honestly.
- Mention assumptions, risks, unresolved decisions, or follow-up work.
- If the implementation requires changing this baseline, propose the specific change and update the document only after agreement.

**This document is the baseline guardrail—not permission to guess unresolved requirements.** When the code, requirements, or this document conflict, stop and explain the conflict rather than silently choosing a direction.

## UI Design Fidelity — Speak Up

- The original Speak Up design slides are the authoritative source for the UI design.
- Preserve the exact color palette and color combinations shown in the original slides.
- Do not introduce new colors, gradients, themes, or color combinations unless explicitly approved.
- UI elements must follow the visual style, layout, spacing, typography, card styles, navigation and component appearance established by the design slides.
- Before implementing a UI screen, refer to the corresponding screen in the original design slides.
- Reuse established design tokens and components wherever possible.
- Extract and centralize color values into design tokens/CSS variables rather than hardcoding colors in individual components.
- If a design detail is unclear or not shown in the slides, use the closest existing design pattern from another Speak Up screen. Do not invent a new visual style.
- Responsive adaptations are allowed, but must preserve the original visual identity.
- Any proposed visual deviation from the original slides must be discussed and approved before implementation.
