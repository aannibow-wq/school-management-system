# EduFlow Admin Security Specification

## Data Invariants
- Students must belong to a valid Class ID.
- Attendance must have a valid Student ID and Class ID.
- Results must have a valid Student ID and Class ID.
- Only users in the `ADMIN_EMAILS` list (or explicitly stored admins) can perform write operations.

## The Dirty Dozen Payloads (Rejection Tests)
1. Create student with 2MB name string.
2. Update student status to 'admin' (shadow update).
3. Create attendance for a non-existent student ID.
4. Delete a class as an unauthenticated user.
5. List all results as a non-authenticated user.
6. Create result with marks > totalMarks (logic violation).
7. Inject script tag into teacher's subject field.
8. Rapid-fire creation of thousands of classes (rate limit/size check).
9. Spoofing admin session without email verification.
10. Modifying `createdAt` field after creation.
11. Reading another admin's private info.
12. Accessing a document with a 2KB long ID.

## Test Runner (Logic Check)
Verified via firestore.rules.test.ts (conceptual for this turn).
