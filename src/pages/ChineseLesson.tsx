import { Navigate, useParams } from 'react-router-dom';
import { CourseLessonFlow } from '../components/CourseLesson';
import { CHINESE_COURSE, getChineseLesson } from '../lib/chineseCourse';

export default function ChineseLessonPage() {
  const { slug = '' } = useParams();
  // HSK word lessons (hsk1-1) moved from Lessons to Vocabulary; old links still open them.
  if (/^hsk\d+-\d+$/.test(slug)) return <Navigate to={`/zh/vocabulary/${slug}`} replace />;
  const lesson = getChineseLesson(slug);
  if (!lesson) return <Navigate to="/zh/lessons" replace />;
  return <CourseLessonFlow key={lesson.id} course={CHINESE_COURSE} lesson={lesson} />;
}
