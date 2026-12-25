import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Check,
  Layers3,
  Mail,
  Target,
  Trophy,
  Video,
} from "lucide-react";
import "./StudentProgressView.css";

const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

const formatDate = (value) => {
  if (!value) return "";
  const [, month, day] = value.split("-");
  return `${day}/${month}`;
};

const sampleCourses = [
  {
    name: "JavaScript cơ bản",
    done: 6,
    total: 12,
    icon: "JS",
    color: "orange",
  },
  { name: "React thực hành", done: 3, total: 10, icon: "⚛", color: "blue" },
];

const StudentProgressView = ({ weekDays, loading, error }) => {
  const studiedCount = weekDays.filter((item) => item.studied).length;

  return (
    <div className="student-progress-page">
      <header className="student-progress-header">
        <h1>Tiến độ của tôi</h1>
        <p>Nhìn lại hành trình và giữ nhịp học</p>
      </header>

      <div className="student-progress-top">
        <section className="student-progress-week keep-dark">
          <div className="student-progress-week-heading">
            <h2>
              <CalendarDays size={29} /> Nhịp học tuần này
            </h2>
            <span className="student-progress-week-count">
              <strong>{loading ? "…" : studiedCount}/7</strong> ngày đã học
            </span>
          </div>

          {error ? (
            <p className="student-progress-week-message">{error}</p>
          ) : (
            <div className="student-progress-days">
              {Array.from({ length: 7 }, (_, index) => {
                const item = weekDays[index];
                const classCount = item?.classes?.length || 0;
                return (
                  <div
                    key={item?.date || index}
                    className={`student-progress-day ${item?.studied ? "is-studied" : ""}`}
                    title={classCount ? `${classCount} lớp theo lịch` : ""}
                  >
                    <strong>{weekdays[index]}</strong>
                    <span>{formatDate(item?.date) || "—"}</span>
                    <span className="student-progress-day-status">
                      {item?.studied ? (
                        <Check size={20} strokeWidth={3} />
                      ) : null}
                    </span>
                    {classCount > 0 && (
                      <small>
                        <Video size={12} /> {classCount} lớp
                      </small>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="student-progress-reminder">
          <h2>
            <Bell size={27} /> Nhắc học
          </h2>
          <div className="student-progress-reminder-inner">
            <div className="student-progress-reminder-row">
              <span className="student-progress-mail-icon">
                <Mail size={28} />
              </span>
              <div>
                <strong>Nhắc học qua email</strong>
                <p>Sau 3 ngày chưa học</p>
              </div>
              <label>
                <input type="checkbox" />
              </label>
            </div>
            <div className="student-progress-reminder-footer">
              <span>nhắc nhở</span>
              <span>
                <Bell size={16} />
                nhắc
              </span>
            </div>
          </div>
        </section>
      </div>

      <section className="student-progress-section">
        <div className="student-progress-section-title">
          <h2>
            <Layers3 size={27} /> Tiến độ theo khóa
          </h2>
          <span>Dữ liệu mẫu</span>
        </div>
        <div className="student-progress-courses">
          {sampleCourses.map((course) => (
            <div className="student-progress-course" key={course.name}>
              <div className={`student-progress-course-icon ${course.color}`}>
                {course.icon}
              </div>
              <div className="student-progress-course-body">
                <strong>{course.name}</strong>
                <p>
                  Hoàn thành:{" "}
                  <b>
                    {course.done}/{course.total}
                  </b>{" "}
                  bài
                </p>
                <div className="student-progress-bar">
                  <span
                    style={{ width: `${(course.done / course.total) * 100}%` }}
                  />
                </div>
              </div>
              <span className="student-progress-percent">
                {Math.round((course.done / course.total) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="student-progress-bottom">
        <section className="student-progress-panel">
          <div className="student-progress-panel-title">
            <h2>
              <ChartNoAxesColumnIncreasing size={27} /> Kết quả học tập
            </h2>
            <span>Dữ liệu mẫu</span>
          </div>
          <p className="student-progress-chart-label">Điểm quiz (thang 10)</p>
          <div className="student-progress-result-content">
            <div className="student-progress-chart">
              {[6, 7, 8].map((score, index) => (
                <div className="student-progress-chart-column" key={index}>
                  <strong>{score}</strong>
                  <div style={{ height: `${score * 10}%` }} />
                  <span>Quiz {index + 1}</span>
                </div>
              ))}
            </div>
            <div className="student-progress-insight">
              <Target size={27} />
              <strong>Điểm quiz gần đây đang cải thiện</strong>
            </div>
          </div>
        </section>

        <section className="student-progress-panel">
          <div className="student-progress-panel-title">
            <h2>
              <Trophy size={27} /> Thành tích
            </h2>
            <span>Dữ liệu mẫu</span>
          </div>
          <div className="student-progress-achievement">
            <div className="student-progress-achievement-number">
              <span>
                <BookOpen size={32} />
              </span>
              <div>
                <strong>8</strong>
                <p>bài đã hoàn thành</p>
              </div>
            </div>
            <div className="student-progress-achievement-award">
              <Award size={65} />
              <strong>
                Hoàn thành
                <br />
                chương đầu
              </strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default StudentProgressView;
