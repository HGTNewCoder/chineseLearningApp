import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { CourseLessonFlow } from '../components/CourseLesson';
import { loadUnits, unitNumberOf } from '../lib/chineseCourse';
import type { Course } from '../lib/course';

export default function ChineseLessonPage() {
  const { slug = '' } = useParams();
  const number = unitNumberOf(slug);
  const [course, setCourse] = useState<Course | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!number) return;
    let active = true;
    setFailed(false);
    loadUnits([number]).then(
      (c) => active && setCourse(c),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [number, tries]);

  // HSK word lessons (hsk1-1) moved from Lessons to Vocabulary; old links still open them.
  if (/^hsk\d+-\d+$/.test(slug)) return <Navigate to={`/zh/vocabulary/${slug}`} replace />;
  if (!number) return <Navigate to="/zh/lessons" replace />;
  const lesson = course?.lessons.find((l) => l.slug === slug);
  if (course && lesson) return <CourseLessonFlow key={lesson.id} course={course} lesson={lesson} />;
  return (
    <section className="page quiz-page">
      <Link to="/zh/lessons" className="back-link">
        ← All lessons
      </Link>
      {failed ? (
        <>
          <p role="alert">This lesson couldn’t be loaded. Check your connection and try again.</p>
          <button className="btn btn-primary" onClick={() => setTries((t) => t + 1)}>
            Try again
          </button>
        </>
      ) : (
        <p className="muted" role="status">
          Loading lesson…
        </p>
      )}
    </section>
  );
}
