/*
# Code Academy — courses, lessons, and learning progress

1. Plain-English explanation
   This migration creates the learning catalogue and the tables that track each
   student's progress. Courses are public read-only content. Progress data
   (enrollments, completed lessons, quiz scores) is private to the signed-in
   student who owns it.

2. New Tables
   - `courses`: one row per learning path (slug, title, description, level,
     category, duration, icon, published flag, sort order).
   - `lessons`: belongs to a course; has title, markdown-ish content text,
     an optional richer HTML body, a quiz stored as JSON, and a sort order.
   - `enrollments`: links a signed-in user to a course they started.
   - `progress`: one row per completed lesson per user.
   - `quiz_attempts`: best score per user per lesson (unique), with earned points.

3. Security
   - Row Level Security is ENABLED on every new table.
   - `courses` and `lessons`: anyone (anon + authenticated) can SELECT — the
     catalogue is public marketing/learning content. No writes from the client.
   - `enrollments`, `progress`, `quiz_attempts`: authenticated users only, and
     each policy checks `auth.uid() = user_id` so students only ever see and
     change their own rows. `user_id` defaults to `auth.uid()` so inserts from
     the client never need to pass the owner explicitly.
   - Grants: SELECT on courses/lessons for anon + authenticated; full CRUD on
     the three progress tables for authenticated only. service_role gets the
     same grants (it bypasses RLS but still needs table privileges).

4. Notes
   - Quiz JSON is stored as `jsonb` and validated loosely by the app layer.
   - This migration is safe to re-run (IF NOT EXISTS / DROP POLICY IF EXISTS).
*/

CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  level text NOT NULL DEFAULT 'Beginner',
  category text NOT NULL DEFAULT 'Programming',
  duration text NOT NULL DEFAULT 'Self-paced',
  icon text NOT NULL DEFAULT '⌘',
  published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL,
  content_html text,
  quiz jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE (course_id, title)
);

CREATE INDEX IF NOT EXISTS idx_lessons_course ON lessons (course_id, sort_order);

CREATE TABLE IF NOT EXISTS enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  score integer NOT NULL,
  total integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_progress_user ON progress (user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments (user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON quiz_attempts (user_id);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;

-- Public catalogue: readable by everyone, writable by no one through the API.
DROP POLICY IF EXISTS "catalogue_courses_select" ON courses;
CREATE POLICY "catalogue_courses_select" ON courses
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "catalogue_lessons_select" ON lessons;
CREATE POLICY "catalogue_lessons_select" ON lessons
FOR SELECT TO anon, authenticated USING (true);

-- Private progress data: owner-scoped, signed-in users only.
DROP POLICY IF EXISTS "select_own_enrollments" ON enrollments;
CREATE POLICY "select_own_enrollments" ON enrollments
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_enrollments" ON enrollments;
CREATE POLICY "insert_own_enrollments" ON enrollments
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_enrollments" ON enrollments;
CREATE POLICY "delete_own_enrollments" ON enrollments
FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_progress" ON progress;
CREATE POLICY "select_own_progress" ON progress
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_progress" ON progress;
CREATE POLICY "insert_own_progress" ON progress
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_progress" ON progress;
CREATE POLICY "delete_own_progress" ON progress
FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_quiz_attempts" ON quiz_attempts;
CREATE POLICY "select_own_quiz_attempts" ON quiz_attempts
FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_quiz_attempts" ON quiz_attempts;
CREATE POLICY "insert_own_quiz_attempts" ON quiz_attempts
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_quiz_attempts" ON quiz_attempts;
CREATE POLICY "update_own_quiz_attempts" ON quiz_attempts
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

GRANT SELECT ON courses, lessons TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON enrollments TO authenticated;
GRANT SELECT, INSERT, DELETE ON progress TO authenticated;
GRANT SELECT, INSERT, UPDATE ON quiz_attempts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON courses, lessons, enrollments, progress, quiz_attempts TO service_role;
