# Daybook Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every document lives under `/users/{userId}` and carries an `ownerId` strictly equal to `{userId}` and `request.auth.uid`.
2. **Verified Email**: Standard authenticated writes require `request.auth.token.email_verified == true`.
3. **PII Isolation**: User `email` resides strictly inside `/users/{userId}`, readable only by `isOwner(userId)`.
4. **Master Gate**: A `habitLog` cannot be created unless the referenced parent habit exists under `/users/{userId}/habits/{habitId}` and the document ID strictly equals `${date}_${habitId}`.
5. **Immutable Identity & Timestamps**: `ownerId`, `createdAt`, `date`, and `habitId` cannot be altered after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
6. **Bounded Payloads**: Every string enforces `.size()` limits verbatim from `firebase-blueprint.json`, every integer is range-checked, and no shadow keys are allowed (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update).

## 2. The Dirty Dozen Adversarial Payloads
1. Cross-user profile read (`GET /users/victimUid` as `attackerUid`) -> `PERMISSION_DENIED`.
2. Unverified email write (`POST /users/u1/entries/2026-12-28` with `email_verified: false`) -> `PERMISSION_DENIED`.
3. Spoofed `ownerId` (`POST /users/u1/entries/2026-12-28` with `ownerId: "victim"`) -> `PERMISSION_DENIED`.
4. Shadow field injection (`POST /users/u1/habits/h1` with `isAdmin: true`) -> `PERMISSION_DENIED`.
5. Oversized diary content (`content` length 25000 > 20000) -> `PERMISSION_DENIED`.
6. Invalid entry ID (`entryId: "not-a-date"` or 200-char string) -> `PERMISSION_DENIED`.
7. Client-forged `createdAt` (`createdAt: 2020-01-01T00:00:00Z`) -> `PERMISSION_DENIED`.
8. Immutable field tampering (`UPDATE /users/u1/entries/2026-12-28` changing `ownerId` or `createdAt`) -> `PERMISSION_DENIED`.
9. Orphaned habitLog (`POST /users/u1/habitLogs/2026-12-28_missing` when parent habit does not exist) -> `PERMISSION_DENIED`.
10. Mismatched habitLog ID (`logId: "2026-12-28_other"` with `habitId: "h1"`) -> `PERMISSION_DENIED`.
11. Value poisoning on habit count (`UPDATE /users/u1/habitLogs/...` with `count: 99999` or string) -> `PERMISSION_DENIED`.
12. Unscoped cross-user list query (`LIST /users/victimUid/entries` as `attackerUid`) -> `PERMISSION_DENIED`.
