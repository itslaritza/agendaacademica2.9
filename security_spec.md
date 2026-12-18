# Security Specification — Cuaderno (Agenda Estudiantil)

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document lives under `/users/{userId}/...`. A user can only read, list, create, update, or delete records where `request.auth.uid == userId` and `data.ownerId == request.auth.uid`.
2. **PII Isolation**: User email lives exclusively inside `/users/{userId}/private/profile`, readable and writable only by the verified owner (`request.auth.uid == userId`).
3. **Referential Integrity**: Every `ScheduleSlot` and `Grade` must reference an existing `Course` document owned by the same user (`existsAfter` supports atomic batch seeding). Optional `courseId` on `Task` and `Note` must be either empty string `""` or an existing `Course` ID belonging to that user.
4. **Temporal & Immutable Field Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation. On updates, `ownerId` and `createdAt` are immutable, and `updatedAt` must equal `request.time`.
5. **Email Verification**: All writes require `request.auth.token.email_verified == true`.
6. **Allowlist & Boundary Guards**: Every `create` verifies `keys().hasAll(...)` and `keys().hasOnly(...)`. Every `update` is action-based with `affectedKeys().hasOnly(...)` and wraps the entire condition with `isValid[Entity](incoming())`.
7. **Reversible Task Completion**: In a personal student planner, users must be able to toggle tasks between `pendiente`, `en_progreso`, and `completada` (including unchecking an accidental completion).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-user read**: Authenticated user `alice` tries to `get` `/users/bob/tasks/t1` -> `PERMISSION_DENIED`.
2. **Cross-user list**: Authenticated user `alice` tries to `list` `/users/bob/courses` -> `PERMISSION_DENIED`.
3. **Owner spoofing on create**: `alice` writes `/users/alice/courses/c1` with `ownerId: "bob"` -> `PERMISSION_DENIED`.
4. **Shadow field injection**: `alice` creates a task with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
5. **ID poisoning**: `alice` creates a course with a 200-char ID or ID containing spaces/`$` -> `PERMISSION_DENIED`.
6. **Unverified email write**: Token has `email_verified: false` attempting to create a note -> `PERMISSION_DENIED`.
7. **Spoofed timestamp**: `alice` creates a task with `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
8. **Immutable field tampering**: `alice` updates an existing task attempting to change `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
9. **Orphaned schedule slot**: `alice` creates a schedule block pointing to non-existent `courseId: "ghost_course"` -> `PERMISSION_DENIED`.
10. **String size overflow (Denial of Wallet)**: `alice` submits a task note of 5,000 characters (limit 1,000) -> `PERMISSION_DENIED`.
11. **Invalid enum / type poisoning**: `alice` updates a task setting `priority: "urgente"` or `status: 123` -> `PERMISSION_DENIED`.
12. **PII blanket access**: `alice` reads `/users/bob/private/profile` -> `PERMISSION_DENIED`.
