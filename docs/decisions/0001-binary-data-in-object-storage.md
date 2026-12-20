# Binary data lives in object storage outside local work

- Status: accepted
- Date: 2026-12-20
- Decided by: the repository owner, under Uniwares-LTD/unitale#64 (the Unitale application, built from this template, took the same decision on 2026-12-19)

## Context

The template stored pictures, variants, copies and private files in MongoDB (`base64`
fields and GridFS) by default in every environment, and `ASSET_STORE=s3` was optional.
Atlas storage and transfer are slow and costly for bytes, and large documents slow every
query that touches them. A derived project that left the default in place stored bytes in
the database in a shared environment. The first-staging helpers also accepted only
`mongo`, and the deployed Redis had no memory ceiling.

## Decision

- Outside local work, bytes go to the private S3-compatible object store
  (`ASSET_STORE=s3`). MongoDB holds metadata, byte counts, digests and object references.
- The MongoDB byte store is accepted only when `APP_ENV` is local or unset. The web app,
  the payment worker and the AI worker refuse it at start, and every use checks again.
  Local work and tests keep the credential-free default.
- Tracked staging and production profiles select `s3`; their public settings are empty
  in the template until a bucket exists. Release tooling names any missing setting and
  requires the two credentials on the host before the profile merge.
- The requirement applies to projects whose enabled modules use the store: `files`, or `runs`
  with `credits` (the rule behind `requiredModuleConfigurations` in `src/lib/project.ts`).
  Boot checks use that set directly. The Python deployment tooling cannot import it, so it
  applies the same rule to the `modules` list of `project.config.json` (`scripts/deploy/asset_rule.py`; a shared fixture test keeps both equal, and a malformed `modules` fails closed); a project extension
  that needs the store with both modules off must keep one on or add its own checks. A project
  without them needs no bucket.
- Redis runs with `noeviction` and an explicit ceiling (see
  [Redis memory](../deployment.md#redis-memory)).

## Consequences

- Each shared environment of a project that uses the store needs a bucket, its three public settings in the profile and
  two credentials on the host before its next release; until then the release stops
  early and the running release is untouched. The owner steps are in the
  [deployment guide](../deployment.md#binary-data-storage).
- Legacy MongoDB bytes remain readable and are deleted with their owner; nothing is
  migrated. Rolling back to an older image keeps working.
- A file store for local work is not part of the template; a derived project may add one.
- A later checkpoint may remove the MongoDB read and write paths.

## Alternatives considered

- Keep MongoDB as the default everywhere: slow, costly and unbounded document growth.
- Keep the staging profile on `mongo` until a bucket exists: the app would refuse to start
  with it, so the profile selects `s3` and the release stops early instead.
- Copy old data with a tool: unnecessary because legacy bytes stay readable; add a copy
  only if the owner wants the old bytes moved.
