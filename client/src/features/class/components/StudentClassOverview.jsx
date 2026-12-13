import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckSquare2,
  Clock3,
  FileQuestion,
  FileText,
  Folder,
  Grid2X2,
  Info,
  MessageCircle,
  Play,
  Send,
  Upload,
  Users,
  Video,
  X,
} from "lucide-react";
import "./StudentClassOverview.css";

const mockPastLessons = [
  { number: 3, title: "Thiết lập môi trường React Native" },
  { number: 2, title: "Làm quen với React Native" },
];

const mockQuiz = { title: "Quiz: Kiến thức nền tảng", duration: "Khoảng 10 phút" };

const formatDeadline = (value) => {
  if (!value) return "Chưa có hạn nộp";
  return new Date(value).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const StudentClassOverview = ({
  classs,
  navigate,
  message = [],
  sendMess,
  assesment,
  showStudentModal,
  setShowStudentModal,
  studentFile,
  setStudentFile,
  selectedAssId,
  setSelectedAssId,
  handSubmitStudent,
  currentUser,
  getDayLabel,
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [chatText, setChatText] = useState("");
  const assignments = Array.isArray(assesment) ? assesment : [];
  const courseId = classs?.courseId?._id || classs?.courseId;
  const lessonPath = courseId && classs?._id
    ? `/student/courses/${courseId}/classes/${classs._id}/lessons`
    : null;

  const sendChat = () => {
    const content = chatText.trim();
    if (!content) return;
    sendMess(content);
    setChatText("");
  };

  const openSubmission = (assignmentId) => {
    setSelectedAssId(assignmentId);
    setShowStudentModal(true);
  };

  const tabs = [
    { id: "overview", label: "Tổng quan", icon: Grid2X2 },
    { id: "lessons", label: "Bài học", icon: Play },
    { id: "work", label: "Bài tập & Quiz", icon: CheckSquare2 },
    { id: "materials", label: "Tài liệu", icon: Folder },
  ];

  return (
    <div className="student-class-page">
      <header className="student-class-header">
        <button type="button" className="student-class-back" onClick={() => navigate(-1)} aria-label="Quay lại">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1>{classs?.className || "Lớp học trực tuyến"}</h1>
          <p>Không gian lớp học của bạn</p>
        </div>
      </header>

      <div className="student-class-teacher">
        <div className="student-class-avatar">
          {classs?.instructorId?.avatar
            ? <img src={classs.instructorId.avatar} alt="" />
            : <span>{classs?.instructorId?.name?.charAt(0) || "G"}</span>}
        </div>
        <div>
          <div className="student-class-teacher-name">
            <strong>{classs?.instructorId?.name || "Giảng viên"}</strong>
            <span className="student-class-mock-mark" title="Chưa có dữ liệu xác minh giảng viên">Xác minh: dữ liệu mẫu</span>
          </div>
          <p>Giảng viên · {classs?.courseId?.title || "Khóa học trực tuyến"}</p>
        </div>
      </div>

      <div className="student-class-top">
        <section className="student-class-meeting">
          <div className="student-class-meeting-content">
            <span className="student-class-meeting-icon"><Video size={31} /></span>
            <div>
              <h2>Phòng học trực tuyến</h2>
              <p>Lịch học cố định của lớp</p>
              <strong>
                {classs?.schedule?.day ? getDayLabel(classs.schedule.day) : "Chưa cập nhật"} · {classs?.schedule?.startTime || "--:--"} – {classs?.schedule?.endTime || "--:--"}
              </strong>
            </div>
          </div>
          <div className="student-class-meeting-actions">
            <a
              className={`student-class-primary ${!classs?.meetingLink ? "is-disabled" : ""}`}
              href={classs?.meetingLink || undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!classs?.meetingLink}
              onClick={(event) => { if (!classs?.meetingLink) event.preventDefault(); }}
            >
              <Video size={18} /> Vào phòng học Google Meet <ArrowRight size={18} />
            </a>
            <button
              type="button"
              className="student-class-outline"
              disabled={!lessonPath}
              onClick={() => lessonPath && navigate(lessonPath)}
            >
              <BookOpen size={18} /> Xem bài học
            </button>
          </div>
          <div className="student-class-react-mark" aria-hidden="true">⚛</div>
        </section>

        <section className="student-class-info">
          <h2><Info size={26} /> Thông tin lớp</h2>
          <div className="student-class-info-list">
            <div><Users size={21} /><span><strong>{classs?.currentStudents ?? 0}/{classs?.maxStudents ?? 0}</strong> học viên</span></div>
            <div><CalendarDays size={21} /><span>Khai giảng <strong>{classs?.startDate || "Chưa cập nhật"}</strong></span></div>
            <div><CalendarDays size={21} /><span>Kết thúc <strong>{classs?.endDate || "Chưa cập nhật"}</strong></span></div>
          </div>
        </section>
      </div>

      <div className="student-class-main">
        <div className="student-class-main-left">
          <nav className="student-class-tabs" aria-label="Nội dung lớp">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                className={activeTab === id ? "active" : ""}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={19} /> {label}
              </button>
            ))}
          </nav>

          {(activeTab === "overview" || activeTab === "lessons") && (
            <div className="student-class-panels">
              <section className="student-class-panel student-class-past">
                <div className="student-class-panel-heading">
                  <span className="student-class-panel-icon"><Play size={20} /></span>
                  <div>
                    <h2>Buổi học đã qua</h2>
                    <p>Xem lại các bài học live trước đây</p>
                  </div>
                  <small>Dữ liệu mẫu</small>
                </div>
                <div className="student-class-card-list">
                  {mockPastLessons.map((lesson) => (
                    <div className="student-class-past-row" key={lesson.number}>
                      <span className="student-class-past-icon"><CalendarDays size={25} /></span>
                      <div>
                        <p>Buổi {lesson.number} <b>LIVE</b></p>
                        <strong>{lesson.title}</strong>
                      </div>
                      <button type="button" disabled title="Cần API trả bài live đã qua">
                        <Play size={13} fill="currentColor" /> Xem lại
                      </button>
                    </div>
                  ))}
                </div>
                {lessonPath && (
                  <button type="button" className="student-class-text-link" onClick={() => navigate(lessonPath)}>
                    Xem danh sách bài học thật <ArrowRight size={15} />
                  </button>
                )}
              </section>

              {activeTab === "overview" && (
                <section className="student-class-panel student-class-tasks">
                  <div className="student-class-panel-heading">
                    <span className="student-class-panel-icon"><CheckSquare2 size={20} /></span>
                    <div>
                      <h2>Việc cần làm</h2>
                      <p>Bài tập của lớp và quiz cần ôn luyện</p>
                    </div>
                  </div>
                  <p className="student-class-data-note">Trạng thái đã nộp bài chưa có dữ liệu ở màn này.</p>
                  <div className="student-class-card-list">
                    {assignments.slice(0, 2).map((item) => (
                      <div className="student-class-task-row" key={item._id}>
                        <span className="student-class-task-icon"><FileText size={20} /></span>
                        <div>
                          <strong>{item.title}</strong>
                          <p><CalendarDays size={13} /> Hạn: {formatDeadline(item.deadline)}</p>
                        </div>
                        <button type="button" onClick={() => openSubmission(item._id)}>Nộp bài</button>
                      </div>
                    ))}
                    {assignments.length === 0 && (
                      <div className="student-class-empty">Chưa có bài tập nào trong lớp.</div>
                    )}
                    <div className="student-class-task-row is-mock">
                      <span className="student-class-task-icon"><FileQuestion size={20} /></span>
                      <div>
                        <strong>{mockQuiz.title}</strong>
                        <p>{mockQuiz.duration} · Dữ liệu mẫu</p>
                      </div>
                      <button type="button" disabled>Vào quiz</button>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === "work" && (
            <section className="student-class-panel student-class-tab-panel">
              <div className="student-class-panel-heading">
                <span className="student-class-panel-icon"><CheckSquare2 size={20} /></span>
                <div><h2>Bài tập & Quiz</h2><p>Các hoạt động học tập của lớp</p></div>
              </div>
              <p className="student-class-data-note">Trạng thái đã nộp bài chưa có dữ liệu ở màn này.</p>
              <div className="student-class-card-list">
                {assignments.map((item) => (
                  <div className="student-class-task-row" key={item._id}>
                    <span className="student-class-task-icon"><FileText size={20} /></span>
                    <div><strong>{item.title}</strong><p><Clock3 size={13} /> Hạn: {formatDeadline(item.deadline)}</p></div>
                    <button type="button" onClick={() => openSubmission(item._id)}>Nộp bài</button>
                  </div>
                ))}
                {assignments.length === 0 && <div className="student-class-empty">Chưa có bài tập nào.</div>}
                <div className="student-class-task-row is-mock">
                  <span className="student-class-task-icon"><FileQuestion size={20} /></span>
                  <div><strong>{mockQuiz.title}</strong><p>Danh sách quiz theo lớp · Dữ liệu mẫu</p></div>
                  <button type="button" disabled>Vào quiz</button>
                </div>
              </div>
            </section>
          )}

          {activeTab === "materials" && (
            <section className="student-class-panel student-class-tab-panel">
              <div className="student-class-panel-heading">
                <span className="student-class-panel-icon"><Folder size={20} /></span>
                <div><h2>Tài liệu</h2><p>File giảng viên đã đính kèm bài tập</p></div>
              </div>
              <div className="student-class-card-list">
                {assignments.filter((item) => item.fileUrl).map((item) => (
                  <a className="student-class-material-row" key={item._id} href={item.fileUrl} target="_blank" rel="noopener noreferrer">
                    <FileText size={20} /><span>{item.title}</span><ArrowRight size={17} />
                  </a>
                ))}
                {!assignments.some((item) => item.fileUrl) && <div className="student-class-empty">Chưa có tài liệu đính kèm.</div>}
              </div>
            </section>
          )}
        </div>

        <aside className="student-class-chat">
          <div className="student-class-chat-heading">
            <div><h2><MessageCircle size={25} /> Chat lớp</h2><p>Trao đổi với giảng viên và các bạn</p></div>
            <span>•••</span>
          </div>
          <div className="student-class-chat-messages">
            {message.length > 0 ? message.map((item, index) => {
              const isMe = String(item.sender?._id) === String(currentUser?._id || currentUser?.userId);
              return (
                <div className={`student-class-message ${isMe ? "is-me" : ""}`} key={item._id || index}>
                  <div className="student-class-message-meta">
                    <strong>{isMe ? "Bạn" : item.sender?.name || "Học viên"}</strong>
                    <span>{item.createdAt ? new Date(item.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : ""}</span>
                  </div>
                  <p>{item.content}</p>
                </div>
              );
            }) : <div className="student-class-chat-empty">Chưa có tin nhắn. Hãy bắt đầu cuộc trò chuyện nhé!</div>}
          </div>
          <div className="student-class-chat-input">
            <input
              value={chatText}
              onChange={(event) => setChatText(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") sendChat(); }}
              placeholder="Nhập tin nhắn cho lớp..."
              aria-label="Tin nhắn cho lớp"
            />
            <button type="button" onClick={sendChat} aria-label="Gửi tin nhắn"><Send size={18} /></button>
          </div>
        </aside>
      </div>

      {showStudentModal && (
        <div className="student-class-modal-backdrop" onClick={() => setShowStudentModal(false)}>
          <div className="student-class-modal" onClick={(event) => event.stopPropagation()}>
            <div className="student-class-modal-heading">
              <div><h2>Nộp bài tập lớp học</h2><p>Tải file bài làm để gửi cho giảng viên</p></div>
              <button type="button" onClick={() => setShowStudentModal(false)} aria-label="Đóng"><X size={20} /></button>
            </div>
            <form onSubmit={handSubmitStudent}>
              <label>Bài tập cần nộp
                <select value={selectedAssId} onChange={(event) => setSelectedAssId(event.target.value)}>
                  <option value="">Chọn bài tập</option>
                  {assignments.map((item) => <option value={item._id} key={item._id}>{item.title}</option>)}
                </select>
              </label>
              <label>File bài làm
                <input type="file" accept=".pdf,.doc,.docx,.zip,.rar,.png,.jpg,.txt" onChange={(event) => setStudentFile(event.target.files[0])} />
              </label>
              {studentFile && <p className="student-class-file-name">{studentFile.name}</p>}
              <div className="student-class-modal-actions">
                <button type="button" onClick={() => setShowStudentModal(false)}>Hủy</button>
                <button type="submit"><Upload size={17} /> Nộp bài</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentClassOverview;
