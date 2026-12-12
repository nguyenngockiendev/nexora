import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  FileQuestion,
  GraduationCap,
  Play,
  Target,
  Video,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./StudentLearningView.css";

const getCoursePath = (course) => {
  const courseId = course?.courseId?._id;
  const classId = course?.classId?._id || course?.classId;
  if (!courseId) return "/courses-all";
  if (course?.type === "live" && classId) {
    return `/student/live/class/${classId}/item`;
  }
  return `/student/courses/${courseId}/item`;
};

const getRecentPath = (lesson) => {
  if (!lesson?.courseId) return "/student";
  if (lesson.classId) {
    return `/student/courses/${lesson.courseId}/classes/${lesson.classId}/lessons`;
  }
  return `/student/courses/${lesson.courseId}/item`;
};

const LearningHero = ({ recentLesson, courses }) => {
  const course = courses.find(
    (item) => String(item?.courseId?._id) === String(recentLesson?.courseId),
  );
  const fallback = courses.find((item) => item.type !== "live") || courses[0];
  const activeCourse = course || fallback;
  const title = recentLesson?.titleLession || activeCourse?.nextLesson?.title;
  const courseTitle = recentLesson?.titleCourse || activeCourse?.courseId?.title;
  const image = activeCourse?.courseId?.thumbnail;
  const link = recentLesson ? getRecentPath(recentLesson) : getCoursePath(activeCourse);

  return (
    <div className="student-learning-hero-shell">
      <svg className="student-learning-hero-shape" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="student-learning-hero-clip" clipPathUnits="objectBoundingBox">
            <path d="M .075 .015 C .035 .015 .005 .06 .005 .15 L .005 .79 C .005 .94 .045 .985 .16 .985 L .70 .985 C .82 .985 .88 .96 .90 .86 C .93 .67 .96 .39 .985 .055 C .98 .015 .84 .015 .66 .02 C .48 .015 .39 .045 .28 .035 C .18 .025 .12 .01 .075 .015 Z" />
          </clipPath>
        </defs>
      </svg>
      <section className="student-learning-hero keep-dark">
      <div className="student-learning-hero-image">
        {image ? <img src={image} alt={courseTitle || "Bài học"} /> : <BookOpen size={76} />}
        <span className="student-learning-hero-play"><Play size={24} fill="currentColor" /></span>
      </div>
      <div className="student-learning-hero-content">
        <span className="student-learning-hero-tag"><GraduationCap size={15} /> Hành trình của bạn</span>
        <p>{courseTitle || "Bắt đầu hành trình học"}</p>
        <h2>{title || "Khám phá bài học đầu tiên"}</h2>
        {recentLesson && (
          <div className="student-learning-hero-progress">
            <span>Tiến độ bài học</span>
            <strong>{recentLesson.percent || 0}%</strong>
            <div><span style={{ width: `${Math.min(100, Math.max(0, Number(recentLesson.percent) || 0))}%` }} /></div>
          </div>
        )}
        <Link to={link} className="student-learning-primary-button">
          <Play size={17} fill="currentColor" /> {recentLesson || activeCourse ? "Tiếp tục học" : "Khám phá khóa học"} <ArrowRight size={17} />
        </Link>
      </div>
      </section>
    </div>
  );
};

const UpcomingClass = ({ nextClass }) => {
  const classId = nextClass?._id;
  const schedule = nextClass?.schedule;
  const scheduleText = schedule?.day
    ? `${schedule.day} · ${schedule.startTime || ""}`
    : "Xem lịch học của bạn";

  return (
    <div className="student-learning-upcoming-shell">
      <svg className="student-learning-upcoming-shape" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="student-learning-upcoming-clip" clipPathUnits="objectBoundingBox">
            <path d="M .20 .015 C .15 .015 .13 .05 .115 .12 L .005 .78 C -.005 .91 .035 .985 .12 .985 L .89 .985 C .965 .985 .995 .94 .995 .85 L .995 .15 C .995 .06 .965 .015 .89 .015 Z" />
          </clipPath>
        </defs>
      </svg>
      <section className="student-learning-upcoming">
      <div className="student-learning-section-icon"><CalendarDays size={23} /></div>
      <h2>Lớp sắp diễn ra</h2>
      {nextClass ? (
        <>
          <div className="student-learning-upcoming-info">
            <span className="student-learning-course-symbol"><Video size={29} /></span>
            <div>
              <h3>{nextClass.className || "Lớp trực tuyến"}</h3>
              <p><Clock3 size={14} /> {scheduleText}</p>
            </div>
          </div>
          <Link to={classId ? `/student/live/class/${classId}/item` : "/student"} className="student-learning-primary-button">
            <Video size={17} /> Xem lớp <ArrowRight size={17} />
          </Link>
        </>
      ) : (
        <div className="student-learning-upcoming-empty">
          <p>Chưa có lớp trực tuyến sắp tới.</p>
          <Link to="/student">Xem khóa học của tôi <ArrowRight size={15} /></Link>
        </div>
      )}
      </section>
    </div>
  );
};

const learningActions = [
  { icon: FileQuestion, title: "Bài kiểm tra", description: "Xem các bài kiểm tra của bạn", action: "Xem bài", path: "/student/quizzes" },
  { icon: ClipboardCheck, title: "Bài học trong lớp", description: "Vào lớp để xem bài và bài tập", action: "Vào lớp", path: "/student" },
  { icon: Target, title: "Kho đề ôn luyện", description: "Luyện tập thêm theo khóa học", action: "Ôn luyện", path: "/student/exam-bank" },
];

const LearningActions = () => (
  <section className="student-learning-section">
    <h2 className="student-learning-heading"><ClipboardCheck size={23} /> Việc bạn có thể làm</h2>
    <div className="student-learning-actions">
      {learningActions.map(({ icon: Icon, title, description, action, path }) => (
        <article className="student-learning-action" key={title}>
          <span className="student-learning-action-icon"><Icon size={25} /></span>
          <div><h3>{title}</h3><p>{description}</p></div>
          <Link to={path}>{action} <ArrowRight size={15} /></Link>
        </article>
      ))}
    </div>
  </section>
);

const LearningCourses = ({ courses, loading, error }) => (
  <section className="student-learning-section">
    <div className="student-learning-section-head">
      <h2 className="student-learning-heading"><BookOpen size={23} /> Khóa học của tôi</h2>
      <Link to="/student">Xem tất cả <ArrowRight size={16} /></Link>
    </div>
    {loading && <p className="student-learning-message">Đang tải khóa học...</p>}
    {!loading && error && <div className="student-learning-message">{error} <Link to="/courses-all">Khám phá khóa học</Link></div>}
    {!loading && !error && courses.length === 0 && (
      <div className="student-learning-message">Bạn chưa có khóa học nào. <Link to="/courses-all">Khám phá khóa học</Link></div>
    )}
    {!loading && courses.length > 0 && (
      <div className="student-learning-courses">
        {courses.slice(0, 2).map((item, index) => {
          const isLive = item.type === "live";
          const title = isLive ? item.classId?.className || item.courseId?.title : item.courseId?.title;
          const image = item.courseId?.thumbnail;
          const progress = Math.min(100, Math.max(0, Number(item.process) || 0));
          const completed = item.completed?.length || 0;
          const total = item.numberStudy?.length || 0;
          return (
            <article className="student-learning-course" key={`${item.courseId?._id || index}-${item.classId?._id || "course"}`}>
              <div className="student-learning-course-image">
                {image ? <img src={image} alt={title || "Khóa học"} /> : <BookOpen size={36} />}
              </div>
              <div className="student-learning-course-content">
                <span>{isLive ? "Lớp trực tuyến" : "Khóa học video"}</span>
                <h3>{title || "Khóa học"}</h3>
                {isLive ? (
                  <p>Học cùng giảng viên theo lịch của lớp</p>
                ) : (
                  <>
                    <p>Hoàn thành {completed}/{total} bài · {progress}%</p>
                    <div className="student-learning-course-progress"><span style={{ width: `${progress}%` }} /></div>
                    <p className="student-learning-next">{item.nextLesson?.title ? `Bài tiếp theo: ${item.nextLesson.title}` : total > 0 && completed >= total ? "Đã hoàn thành các bài học" : "Bắt đầu bài học đầu tiên"}</p>
                  </>
                )}
              </div>
              <Link className="student-learning-course-link" to={getCoursePath(item)} aria-label={`Mở ${title || "khóa học"}`}><ChevronRight size={22} /></Link>
            </article>
          );
        })}
      </div>
    )}
  </section>
);

const StudentLearningView = ({ name, courses = [], loading, error, recentLesson, nextClass }) => (
  <div className="student-learning-page">
    <header className="student-learning-header">
      <span className="student-learning-eyebrow">Không gian học của {name || "bạn"}</span>
      <p>Chọn việc tiếp theo và bắt đầu ngay.</p>
    </header>
    <div className="student-learning-top">
      <LearningHero recentLesson={recentLesson} courses={courses} />
      <UpcomingClass nextClass={nextClass} />
    </div>
    <LearningActions />
    <LearningCourses courses={courses} loading={loading} error={error} />
  </div>
);

export default StudentLearningView;
