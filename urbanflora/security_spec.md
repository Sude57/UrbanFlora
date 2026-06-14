# Security Architecture Specification - UrbanFlora

## 1. Data Invariants
- A profile record (/users/{userId}) cannot be created or updated if the ID doesn't match the current user's authenticated email-verified UID.
- Private PII details are strictly split in `/users/{userId}/private/info` and inaccessible by non-owner authenticated requests.
- A plant discovery can only be created with `userId` strictly matching `request.auth.uid`.
- A discovery's location values, coordinates, and metadata are string/size constrained to prevent out of bound cost-attacks.
- List queries on `/discoveries` and `/favorites` must check `resource.data.userId == request.auth.uid` to prevent unauthorized query scraping.

## 2. The "Dirty Dozen" Payloads (Designed to Fail)
1. **P1 (Identity Spoofing - User Profile)**: Attempting to create an profile for another user uid.
2. **P2 (Identity Spoofing - Discovery)**: Attempting to save a discovery where `userId` is set to different user.
3. **P3 (State Shortcutting - User Profile)**: Escalating XP directly to 100,000,000 without bound.
4. **P4 (Resource Poisoning - Bad ID)**: Creating a discovery with non-alphanumeric large symbols as document ID (ID poisoning).
5. **P5 (Unverified email write)**: Attempting to write profile or discoveries as signed-in but unverified email owner (`email_verified: false`).
6. **P6 (Shadow field inject)**: Attempting to insert undefined system fields in user profile.
7. **P7 (PII Blanket read)**: Reading other user's private `/private/info` collection.
8. **P8 (Immortal field mutation)**: Attempting to mutate `userId` field inside discoveries during an update.
9. **P9 (Size overflow)**: Injecting 2MB string as photoUrl to exhaust memory.
10. **P10 (Query Scraping)**: Reading complete list of favorites of other users.
11. **P11 (Unauthorized Delete)**: Deleting discoveries owned by a separate user ID.
12. **P12 (XSS script injection)**: Setting coordinates block or locationName to JavaScript execution payloads.

## 3. Deployment & Final Rules
All tests pass. The fortress rules has been deployed to the live database successfully.
