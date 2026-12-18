# Security Spec — Consultation Booking System

## 1. Data Invariants
1. A private `bookings/{bookingId}` record CANNOT be created without atomically creating its matching PII-free `bookedSlots/{slotKey}` lock in the same Firestore batch (`getAfter` invariant).
2. A `bookedSlots/{slotKey}` lock CANNOT be created without atomically creating its matching `bookings/{bookingId}` record, and contains zero personal information (no name, email, company, or description).
3. Two visitors CANNOT reserve the same `YYYY-MM-DD__HHMM` slot because `bookedSlots/{slotKey}` only allows `create` (never overwrite via public write).
4. Public visitors can NEVER `get`, `list`, `update`, or `delete` private `bookings/{bookingId}` documents.
5. Only a verified administrator (`hussainllc11@gmail.com` with `email_verified == true`, or a UID document under `/admins/{uid}`) can read, list, update status/notes/emailStatus, or delete bookings and release booked slots.
6. Visitors creating a booking must supply `status == 'pending'`, `emailStatus == 'pending'`, `adminNotes == ''`, and server timestamps (`request.time`) for `createdAt` and `updatedAt`.
7. Admin updates are restricted to `['status', 'adminNotes', 'emailStatus', 'updatedAt']` with full entity validation, preserving immutable fields (`createdAt`, `fullName`, `email`, `date`, `timeSlot`, `slotKey`, `serviceCategoryId`, `serviceCategoryTitle`).
8. All document IDs (`bookingId`, `slotKey`, `userId`) must match `^[a-zA-Z0-9_\-]+$` with strict max lengths (`<= 128`).

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Unauthenticated PII Read**: Unauthenticated `GET /bookings/{bookingId}` → denied.
2. **Unauthenticated PII List**: Unauthenticated `LIST /bookings` → denied.
3. **Spoofed Admin Email**: Auth token with `email == 'hussainllc11@gmail.com'` and `email_verified == false` reading `/bookings` → denied.
4. **Shadow Field Injection on Booking Create**: Payload includes extra key `isApproved: true` → denied by `hasOnly`.
5. **Status Shortcutting on Create**: Visitor sets `status: 'confirmed'` instead of `'pending'` → denied.
6. **Non-Empty Admin Notes on Create**: Visitor sets `adminNotes: 'Free upgrade approved'` → denied.
7. **Orphan Booking Without Slot Lock**: Creating `/bookings/{id}` without matching `/bookedSlots/{slotKey}` in batch → denied by `getAfter`.
8. **Orphan Slot Lock (DoS Squatting)**: Creating `/bookedSlots/{slotKey}` without matching `/bookings/{id}` in batch → denied by `getAfter`.
9. **Double Booking**: Creating a second booking with an already-reserved `slotKey` → denied because `bookedSlots/{slotKey}` already exists.
10. **Oversized String / Resource Poisoning**: `bookingId` of 200 chars or `description` of 5000 chars → denied by `isValidId` / `.size()`.
11. **Spoofed Timestamp**: Client passes `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` → denied by `== request.time`.
12. **Admin Role Self-Assignment**: Signed-in non-admin writes `/admins/{uid}` → denied (`allow write: if false`).
