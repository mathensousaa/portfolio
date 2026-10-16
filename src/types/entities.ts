/**
 * The contract this frontend owns and the backend must honour.
 *
 * Authority for every column, type, nullability and relation:
 * `../portfolio-api/docs/tasks/phase-1-entities.md`. The names below are the camelCase projection
 * of the backend's snake_case columns (D-03) — the snake_case names are an implementation detail
 * the backend converts at its serializer.
 *
 * Field rules: a nullable backend column is `| null` and never an optional property (D-04), and
 * `metadata` is `Record<string, unknown>` so the type boundary is never erased by an untyped
 * value. This module is compile-time only and costs nothing at run time (D-02).
 */

/** The CV profile — a singleton row (the backend's `id` defaults to 1). */
export interface Profile {
  id: number
  name: string
  title: string
  subtitle: string | null
  location: string
  email: string
  phone: string | null
  avatarUrl: string | null
  summary: string
  metadata: Record<string, unknown> | null
  updatedAt: string
}

/**
 * The aggregate `GET /resume` payload (D-16). Task 2 widens it to the backend's exact key order;
 * the tracer path only needs `profile`.
 */
export interface ResumeResponse {
  profile: Profile
}
