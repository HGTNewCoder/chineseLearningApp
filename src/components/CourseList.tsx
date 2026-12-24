import { Link } from 'react-router-dom';
import { lessonDone, nextLesson, type Course } from '../lib/course';
import { Icon } from './Icon';

type Cards = Record<string, unknown>;

/** A course, unit by unit. Lessons are never locked; they show done or up next. */
export function CourseList({ course, cards }: { course: Course; cards: Cards }) {
  const current = nextLesson(course, cards);
  return (
    <div className="course">
      {course.units.map((unit, u) => {
        const done = unit.lessons.filter((l) => lessonDone(cards, l)).length;
        return (
          <section key={unit.slug} className="course__unit" aria-labelledby={`course-${unit.slug}`}>
            <div className="course__head">
              <h3 id={`course-${unit.slug}`}>
                Unit {u + 1} · {unit.title}
              </h3>
              <p className="muted small">
                {unit.summary} · {done} of {unit.lessons.length} done
              </p>
            </div>
            <ol className="units">
              {unit.lessons.map((lesson) => {
                const finished = lessonDone(cards, lesson);
                const state = finished ? ' is-done' : lesson === current ? ' is-current' : '';
                return (
                  <li key={lesson.id}>
                    <Link to={`${course.path}/${lesson.slug}`} className={`card unit${state}`}>
                      <span className="unit__glyph unit__glyph--long" aria-hidden="true">
                        {course.lessons.indexOf(lesson) + 1}
                      </span>
                      <div className="unit__body">
                        <h4>{lesson.title}</h4>
                        <p lang={course.lang}>{lesson.pattern}</p>
                      </div>
                      {finished ? (
                        <span className="unit__state">
                          <Icon name="check" />
                          <span className="visually-hidden">Done</span>
                        </span>
                      ) : lesson === current ? (
                        <span className="pill">Up next</span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
