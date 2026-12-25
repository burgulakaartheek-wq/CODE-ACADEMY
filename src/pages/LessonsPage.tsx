import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Layout } from "../components/Layout";
import { useAuth } from "../auth";
import { useToast } from "../toast";
import { supabase } from "../lib/supabaseClient";
import type { Course, Lesson, QuizQuestion } from "../lib/types";

/* ---------------- Catalog page ---------------- */

export function LessonsPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    supabase
      .from("courses")
      .select("*")
      .eq("published", true)
      .order("sort_order")
      .then(({ data, error }) => {
        if (error || !data) setStatus("error");
        else {
          setCourses(data as Course[]);
          setStatus("ready");
        }
      });
  }, []);

  return (
    <Layout>
      <main className="wrap inner-page">
        <div className="eyebrow">LEARN AT YOUR OWN PACE</div>
        <h1>
          Build your <span className="gradient-text">foundations.</span>
        </h1>
        <p className="page-lead">
          Short starter lessons with a quick check at the end. Choose a topic to begin.
        </p>
        {status === "loading" && <p className="form-hint">Loading lessons…</p>}
        {status === "error" && (
          <p className="error-text">Lessons could not be loaded. Please try again shortly.</p>
        )}
        <div className="lesson-grid">
          {courses.map((course) => (
            <article className="path-card" key={course.id}>
              <div className="card-tag">{course.category.toUpperCase()}</div>
              <h3>
                {course.icon} {course.title}
              </h3>
              <p>{course.description}</p>
              <div className="course-meta">
                <span>{course.level}</span>
                <span>{course.duration}</span>
              </div>
              <Link to={`/lessons/${course.slug}`}>Start course →</Link>
            </article>
          ))}
        </div>
      </main>
    </Layout>
  );
}

/* ---------------- Course / lesson reader ---------------- */

function QuizBlock({
  lessonId,
  questions,
}: {
  lessonId: string;
  questions: QuizQuestion[];
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const allAnswered = questions.every((_, index) => answers[index] !== undefined);

  async function submitQuiz() {
    const score = questions.reduce((total, question, index) => {
      return total + (answers[index] === question.answer ? 1 : 0);
    }, 0);
    setResult(
      score === questions.length
        ? `You scored ${score}/${questions.length}. Excellent work!`
        : `You scored ${score}/${questions.length}. Review the lesson and try again.`
    );

    if (!user) {
      showToast("Sign in to save your quiz scores.", "error");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("quiz_attempts").upsert(
      {
        user_id: user.id,
        lesson_id: lessonId,
        score,
        total: questions.length,
      },
      { onConflict: "user_id,lesson_id" }
    );
    setSaving(false);
    if (error) {
      showToast("Your score could not be saved.", "error");
    } else {
      showToast("Quiz score saved.");
    }
  }

  return (
    <section className="quiz-panel">
      <div className="eyebrow">KNOWLEDGE CHECK</div>
      <h2>Check your understanding</h2>
      {questions.map((question, questionIndex) => (
        <fieldset key={questionIndex}>
          <legend>
            {questionIndex + 1}. {question.question}
          </legend>
          {question.options.map((option, optionIndex) => (
            <label key={optionIndex}>
              <input
                type="radio"
                name={`q-${questionIndex}`}
                checked={answers[questionIndex] === optionIndex}
                onChange={() =>
                  setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }))
                }
              />{" "}
              {option}
            </label>
          ))}
        </fieldset>
      ))}
      <button className="button primary" disabled={!allAnswered || saving} onClick={() => void submitQuiz()}>
        Check my answers →
      </button>
      {result && (
        <p className={result.startsWith("You scored " + questions.length) ? "success-text" : "form-hint"} aria-live="polite">
          {result}
        </p>
      )}
    </section>
  );
}

export function CoursePage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (!slug) return;
    setStatus("loading");
    supabase
      .from("courses")
      .select("*")
      .eq("slug", slug)
      .maybeSingle()
      .then(({ data: courseData }) => {
        if (!courseData) {
          setStatus("error");
          return;
        }
        setCourse(courseData as Course);
        supabase
          .from("lessons")
          .select("*")
          .eq("course_id", (courseData as Course).id)
          .order("sort_order")
          .then(({ data: lessonData }) => {
            if (lessonData) {
              setLessons(lessonData as Lesson[]);
              setActiveId((lessonData as Lesson[])[0]?.id ?? null);
            }
            setStatus("ready");
          });
      });
  }, [slug]);

  useEffect(() => {
    if (!user || lessons.length === 0) {
      setCompleted(new Set());
      return;
    }
    supabase
      .from("progress")
      .select("lesson_id")
      .in("lesson_id", lessons.map((lesson) => lesson.id))
      .eq("user_id", user.id)
      .then(({ data }) => {
        if (data) setCompleted(new Set(data.map((row) => row.lesson_id as string)));
      });
  }, [user, lessons]);

  const activeLesson = lessons.find((lesson) => lesson.id === activeId) ?? null;
  const allDone = lessons.length > 0 && lessons.every((lesson) => completed.has(lesson.id));

  async function markComplete(lesson: Lesson) {
    if (!user) {
      showToast("Sign in to save your progress.", "error");
      return;
    }
    const { error } = await supabase
      .from("progress")
      .insert({ user_id: user.id, lesson_id: lesson.id });
    if (error && error.code !== "23505") {
      showToast("Progress could not be saved.", "error");
      return;
    }
    setCompleted((prev) => new Set(prev).add(lesson.id));
    showToast("Lesson marked complete.");
    const index = lessons.findIndex((l) => l.id === lesson.id);
    const next = lessons[index + 1];
    if (next) setActiveId(next.id);
  }

  if (status === "loading") {
    return (
      <Layout>
        <main className="wrap inner-page">
          <p className="form-hint">Loading course…</p>
        </main>
      </Layout>
    );
  }
  if (status === "error" || !course) {
    return (
      <Layout>
        <main className="wrap inner-page">
          <p className="error-text">That course could not be found.</p>
          <Link className="button ghost" to="/lessons">
            ← Back to lessons
          </Link>
        </main>
      </Layout>
    );
  }

  return (
    <Layout>
      <main className="wrap inner-page">
        <div className="eyebrow">{course.category.toUpperCase()}</div>
        <h1>
          {course.title}
          {allDone && <span className="accent"> ✓</span>}
        </h1>
        <p className="page-lead">{course.description}</p>
        <div className="course-meta">
          <span>{course.level}</span>
          <span>{course.duration}</span>
          {allDone && <span style={{ color: "var(--success)" }}>Completed</span>}
        </div>
        <div className="lesson-layout">
          <nav className="lesson-nav" aria-label="Course lessons">
            {lessons.map((lesson, index) => (
              <button
                key={lesson.id}
                className={`lesson-nav-item ${lesson.id === activeId ? "active" : ""} ${
                  completed.has(lesson.id) ? "done" : ""
                }`}
                onClick={() => setActiveId(lesson.id)}
              >
                {completed.has(lesson.id) ? "✓ " : ""}
                {index + 1}. {lesson.title}
              </button>
            ))}
          </nav>
          <div>
            {activeLesson ? (
              <article className="lesson-content">
                <span className="card-tag">
                  LESSON {lessons.findIndex((l) => l.id === activeLesson.id) + 1} ·{" "}
                  {completed.has(activeLesson.id) ? "COMPLETED" : "IN PROGRESS"}
                </span>
                <h2>{activeLesson.title}</h2>
                <div className="lesson-body">{activeLesson.content}</div>
                <div className="lesson-actions">
                  {completed.has(activeLesson.id) ? (
                    <span className="lesson-status">✓ Completed</span>
                  ) : (
                    <button
                      className="button primary"
                      disabled={authLoading}
                      onClick={() => void markComplete(activeLesson)}
                    >
                      Mark lesson complete ✓
                    </button>
                  )}
                </div>
                {activeLesson.quiz.length > 0 && (
                  <QuizBlock lessonId={activeLesson.id} questions={activeLesson.quiz} />
                )}
              </article>
            ) : (
              <p className="form-hint">This course has no lessons yet.</p>
            )}
          </div>
        </div>
        {allDone && !user && (
          <div className="note-panel">
            <b>Keep your progress</b>
            <p>Create a free account to save what you have finished and track every course.</p>
            <button className="button primary" onClick={() => navigate("/register")}>
              Create account →
            </button>
          </div>
        )}
      </main>
    </Layout>
  );
}
