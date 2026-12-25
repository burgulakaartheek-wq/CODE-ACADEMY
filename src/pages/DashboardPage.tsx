import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { useAuth } from "../auth";
import { supabase } from "../lib/supabaseClient";
import type { Course, Lesson } from "../lib/types";

interface CourseProgress {
  course: Course;
  total: number;
  done: number;
}

export function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [progressRows, setProgressRows] = useState<CourseProgress[]>([]);
  const [lessonCount, setLessonCount] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    let cancelled = false;

    async function load() {
      const [lessonAll, enrollData, progressData, quizData] = await Promise.all([
        supabase.from("lessons").select("id, course_id, title, sort_order, course:courses(*)"),
        supabase.from("enrollments").select("course_id").eq("user_id", user!.id),
        supabase.from("progress").select("lesson_id").eq("user_id", user!.id),
        supabase.from("quiz_attempts").select("id").eq("user_id", user!.id),
      ]);

      if (cancelled) return;
      if (lessonAll.error || !lessonAll.data) {
        setStatus("error");
        return;
      }

      const allLessons = lessonAll.data as unknown as Array<Lesson & { course: Course }>;
      const doneIds = new Set((progressData.data ?? []).map((row) => row.lesson_id as string));
      const enrolledIds = new Set((enrollData.data ?? []).map((row) => row.course_id as string));

      const byCourse = new Map<string, CourseProgress>();
      for (const lesson of allLessons) {
        const entry = byCourse.get(lesson.course_id) ?? {
          course: lesson.course,
          total: 0,
          done: 0,
        };
        entry.total += 1;
        if (doneIds.has(lesson.id)) entry.done += 1;
        byCourse.set(lesson.course_id, entry);
      }

      setProgressRows([...byCourse.values()].sort((a, b) => a.course.sort_order - b.course.sort_order));
      setLessonCount(doneIds.size);
      setQuizCount(quizData.data?.length ?? 0);
      setStatus("ready");

      // Keep an enrollment row for each course the learner has touched,
      // so the dashboard shows started courses even with zero lessons done.
      const startedCourseIds = new Set(
        allLessons.filter((lesson) => doneIds.has(lesson.id)).map((lesson) => lesson.course_id)
      );
      const missing = [...startedCourseIds].filter((courseId) => !enrolledIds.has(courseId));
      if (missing.length > 0) {
        await supabase
          .from("enrollments")
          .insert(missing.map((courseId) => ({ user_id: user!.id, course_id: courseId })));
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  if (authLoading || (user && status === "loading")) {
    return (
      <Layout>
        <main className="wrap inner-page">
          <p className="form-hint">Loading your learning space…</p>
        </main>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <main className="wrap inner-page">
          <div className="eyebrow">YOUR SPACE</div>
          <h1>
            Learning <span className="gradient-text">dashboard.</span>
          </h1>
          <p className="page-lead">Please log in to view your learning space.</p>
          <div className="hero-actions">
            <Link className="button primary" to="/login">
              Log in →
            </Link>
            <Link className="button ghost" to="/register">
              Create account
            </Link>
          </div>
        </main>
      </Layout>
    );
  }

  const name = user.user_metadata?.name ?? user.email ?? "learner";

  return (
    <Layout>
      <main className="wrap inner-page">
        <div className="eyebrow">YOUR SPACE</div>
        <h1>
          Learning <span className="gradient-text">dashboard.</span>
        </h1>
        <p className="page-lead">Welcome, {name}. Keep exploring and building.</p>

        {status === "error" ? (
          <p className="error-text">Your progress could not be loaded. Please refresh to retry.</p>
        ) : (
          <>
            <div className="dash-stats">
              <div className="dash-stat">
                <strong>{progressRows.filter((row) => row.done === row.total && row.total > 0).length}</strong>
                <span>Courses completed</span>
              </div>
              <div className="dash-stat">
                <strong>{lessonCount}</strong>
                <span>Lessons finished</span>
              </div>
              <div className="dash-stat">
                <strong>{quizCount}</strong>
                <span>Quizzes taken</span>
              </div>
            </div>

            <div className="dash-grid">
              {progressRows.map((row) => {
                const percent = row.total === 0 ? 0 : Math.round((row.done / row.total) * 100);
                return (
                  <article className="path-card" key={row.course.id}>
                    <div className="card-tag">
                      {row.done === row.total && row.total > 0 ? "COMPLETED" : "IN PROGRESS"}
                    </div>
                    <h3>
                      {row.course.icon} {row.course.title}
                    </h3>
                    <p>
                      {row.done} of {row.total} lessons finished.
                    </p>
                    <div className="course-progress-row">
                      <div className="progress-bar">
                        <div style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                    <Link to={`/lessons/${row.course.slug}`}>
                      {row.done === 0 ? "Start course →" : "Continue →"}
                    </Link>
                  </article>
                );
              })}
              <article className="path-card">
                <div className="card-tag">PRACTICE</div>
                <h3>Build something</h3>
                <p>Use the coding playground to experiment with a small webpage.</p>
                <Link to="/playground">Open playground →</Link>
              </article>
            </div>
          </>
        )}
      </main>
    </Layout>
  );
}
