# Security Specification — GroupVerse Community Platform

## 1. Data Invariants
1. **Default Deny**: No collection or path is accessible unless explicitly matched and permitted.
2. **PII Isolation**: User `email`, `phone`, and `blockedUserIds` live exclusively in `/usersPrivate/{userId}` and are readable/writable only by the account owner or verified App Admin (`chhotuyadav09997@gmail.com` with `email_verified == true`).
3. **Master Gate**: Access to group messages, tasks, notes, and expenses requires verified membership in `/groups/{groupId}/members/{request.auth.uid}` (or App Admin). Revoking membership immediately revokes all subcollection access.
4. **No Self-Assigned Privileges**: Users cannot self-assign `role: 'admin'` or `role: 'owner'` when joining an existing group, nor write to `/admins/{uid}` or `/appConfig/community`.
5. **Private Group Enumeration Guard**: `/inviteCodes` allows single-document `get` only (no `list`). Private groups cannot be listed or read by non-members.
6. **Atomic Membership Sync**: Creating a group requires creating the creator's `'owner'` member record in the same batch (`existsAfter`). Joining/leaving a group updates `memberCount` atomically (`getAfter`).
7. **Identity Integrity**: Every message, task, note, and expense verifies `senderId`/`createdBy`/`updatedById`/`paidBy == request.auth.uid`.
8. **Temporal Integrity**: `createdAt` and `updatedAt` are strictly validated against `request.time` on write.
9. **Path & Size Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string/array field enforces strict `.size()` caps.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection** on `/users/{uid}`: `{ id: 'u1', name: 'Evil', avatar: '', bio: '', joinedAt: now, updatedAt: now, isAdmin: true }` → `PERMISSION_DENIED` (`hasOnly`).
2. **PII Read by Non-Owner** on `/usersPrivate/victimUid` → `PERMISSION_DENIED` (`isOwner(userId)`).
3. **Email Spoofing** on `/appConfig/community` with `email: 'chhotuyadav09997@gmail.com', email_verified: false` → `PERMISSION_DENIED`.
4. **Self-Promotion** on `/groups/g1/members/attacker`: `{ userId: 'attacker', role: 'admin', ... }` → `PERMISSION_DENIED`.
5. **Private Group Scraping** (`list` on `/groups` or `/inviteCodes`) → `PERMISSION_DENIED`.
6. **ID Poisoning** on `/groups/{150-char-invalid-id}` → `PERMISSION_DENIED`.
7. **Message Spoofing** on `/groups/g1/messages/m1` with `senderId: 'otherUser'` → `PERMISSION_DENIED`.
8. **Non-Member Read** on `/groups/privateGroup/messages` → `PERMISSION_DENIED`.
9. **Orphaned Group Join** (creating `/groups/g1/members/u2` with wrong `usedJoinCode` on a private group) → `PERMISSION_DENIED`.
10. **Fake Timestamp** on `/groups/g1/messages/m2` with `createdAt: '2020-01-01'` → `PERMISSION_DENIED`.
11. **Value Poisoning** on message update (`reactions: 'not-a-list'` or `text: <10KB string>`) → `PERMISSION_DENIED`.
12. **Immutable Owner Tampering** on `/groups/g1` updating `ownerId` or `createdAt` → `PERMISSION_DENIED`.
