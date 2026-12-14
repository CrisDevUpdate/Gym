# Forja Gym — Firestore Security Specification

## 1. Data Invariants
1. **Strict PII Isolation**: `/users/{userId}` contains email, phone, and billing data; only the document owner or a verified Coach (`isAdmin()`) may read it. Non-PII leaderboard entries are isolated under `/monthlyRankings/{monthKey}/entries/{userId}`.
2. **No Self-Assigned Coach Role**: A standard user creating `/users/{uid}` MUST have `role == 'alumno'` and cannot modify `role`, `days`, `price`, `method`, `plan`, or `lastPaymentDate`. Only verified admins can manage roles, payments, plans, templates, classes, exercise guides, and posts.
3. **Master Gate on Subcollections**: Every subcollection write (`payments`, `routines`, `workoutLogs`, `bodyLogs`, `checkins`, `bookings`, `likes`) verifies parent document existence via `exists(...)`.
4. **Atomic Like Counters**: Creating or deleting `/posts/{postId}/likes/{uid}` MUST occur atomically with incrementing or decrementing `likesCount` by exactly 1 on `/posts/{postId}` (`getAfter` / `existsAfter`).
5. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps MUST equal `request.time`; `createdAt` and owner IDs (`uid`, `userId`, `authorId`, `createdBy`) are immutable after creation.
6. **Path & Size Hardening**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), every string has explicit `.size()` bounds, and arrays are strictly bounded (`sets <= 20`, `labels == 7`, per-day exercises `<= 25`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Role Self-Escalation on Create**: Student creates `/users/stu1` with `{ role: "coach", ... }`. Expected: `PERMISSION_DENIED`.
2. **Billing Self-Tampering on Update**: Student updates `/users/stu1` changing `lastPaymentDate` or `days`. Expected: `PERMISSION_DENIED`.
3. **Shadow / Ghost Field Injection**: Student updates `/users/stu1` adding `{ isVerified: true }` alongside `unit`. Expected: `PERMISSION_DENIED`.
4. **Cross-User PII Read**: Student `stu1` calls `get` on `/users/stu2` or `list` on `/users`. Expected: `PERMISSION_DENIED`.
5. **Email Spoofing (Unverified Admin Email)**: Unverified token (`email_verified: false`) with admin email attempts write to `/plans/p1`. Expected: `PERMISSION_DENIED`.
6. **Orphaned Booking Write**: Student creates `/classes/nonexistent/bookings/stu1_2026-12-12`. Expected: `PERMISSION_DENIED`.
7. **Identity Spoofing on Workout Log**: Student `stu1` creates `/users/stu1/workoutLogs/log1` with `{ userId: "stu2", ... }`. Expected: `PERMISSION_DENIED`.
8. **Client-Forged Timestamp**: Student creates `/users/stu1/checkins/2026-12-12` with `createdAt: new Date("2020-01-01")` instead of `serverTimestamp()`. Expected: `PERMISSION_DENIED`.
9. **Non-Atomic Like Counter Manipulation**: Student updates `/posts/post1` incrementing `likesCount` by +1 without creating `/posts/post1/likes/stu1` in the same batch. Expected: `PERMISSION_DENIED`.
10. **Path ID Poisoning**: Client writes to `/users/stu1/workoutLogs/invalid$id!with/spaces` or a 200-char ID. Expected: `PERMISSION_DENIED`.
11. **Value Poisoning / Oversized Payload**: Student updates `/users/stu1` with `name` of 500 characters or `unit: 12345`. Expected: `PERMISSION_DENIED`.
12. **Unbounded Array / Invalid Sets**: Student creates `/users/stu1/workoutLogs/log1` with 25 sets or `sets: ["invalid"]`. Expected: `PERMISSION_DENIED`.
