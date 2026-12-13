import { useEffect, useState } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, CalendarDays, CheckSquare2, FileText,
  Folder, Grid2X2, Info, MessageCircle, MoreHorizontal, Plus, Send,
  Upload, Users, Video, X,
} from "lucide-react";
import { GetLessionDetails } from "../../lesson/api/lession-api";
import "./InstructorClassOverview.css";

const tabs = [
  { id: "overview", label: "Tổng quan", icon: Grid2X2 },
  { id: "lessons", label: "Bài học", icon: Video },
  { id: "work", label: "Bài tập & Quiz", icon: CheckSquare2 },
  { id: "materials", label: "Tài liệu", icon: Folder },
  { id: "students", label: "Học viên", icon: Users },
];

const InstructorClassOverview = ({
  classs, navigate, message = [], sendMess, assesment, showUploadModal,
  setShowUploadModal, input, handleInputChange, Assfile, setAssfile, handsumbit,
  getDayLabel,
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [chatText, setChatText] = useState("");
  const [lessons, setLessons] = useState([]);
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [lessonsError, setLessonsError] = useState("");
  const courseId = classs?.courseId?._id || classs?.courseId;
  const classId = classs?._id;
  const curriculumPath = courseId && classId
    ? `/instructor/lessons/${courseId}/classes/${classId}`
    : null;
  const studentsPath = classId ? `/instructor/classes/${classId}/students` : null;
  const assignments = Array.isArray(assesment) ? assesment : [];
  const sortedLessons = [...lessons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  useEffect(() => {
    if (!courseId || !classId) return;
    let active = true;
    const loadLessons = async () => {
      setLessonsLoading(true);
      setLessonsError("");
      try {
        const result = await GetLessionDetails(courseId, classId);
        if (active) setLessons(Array.isArray(result) ? result : []);
      } catch (error) {
        if (active) setLessonsError(error?.response?.data?.message || "Không tải được bài học của lớp.");
      } finally {
        if (active) setLessonsLoading(false);
      }
    };
    loadLessons();
    return () => { active = false; };
  }, [courseId, classId]);

  const sendChat = () => {
    const content = chatText.trim();
    if (!content) return;
    sendMess(content);
    setChatText("");
  };

  const showLessons = activeTab === "overview" || activeTab === "lessons";
  const showAssignments = activeTab === "overview" || activeTab === "work" || activeTab === "materials";

  return (
    <div className="instructor-class-page">
      <header className="instructor-class-header">
        <button type="button" className="instructor-class-back" onClick={() => navigate(-1)} aria-label="Quay lại"><ArrowLeft size={20} /></button>
        <div><h1>{classs?.className || "Lớp học trực tuyến"}</h1><p>Không gian quản lý lớp học</p></div>
      </header>

      <div className="instructor-class-teacher">
        <div className="instructor-class-avatar">
          {classs?.instructorId?.avatar
            ? <img src={classs.instructorId.avatar} alt="" />
            : <span>{classs?.instructorId?.name?.charAt(0) || "G"}</span>}
        </div>
        <div><strong>{classs?.instructorId?.name || "Giảng viên"}</strong><p>Giảng viên · {classs?.courseId?.title || "Khóa học của lớp"}</p></div>
      </div>

      <div className="instructor-class-top">
        <section className="instructor-class-meeting">
          <div className="instructor-class-meeting-content">
            <span className="instructor-class-meeting-icon"><Video size={31} /></span>
            <div><h2>Phòng học trực tuyến</h2><p>Lịch học cố định của lớp</p><strong>{getDayLabel(classs?.schedule?.day)} · {classs?.schedule?.startTime || "--:--"} – {classs?.schedule?.endTime || "--:--"}</strong></div>
          </div>
          <div className="instructor-class-meeting-actions">
            <a href={classs?.meetingLink || undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!classs?.meetingLink} onClick={(event) => { if (!classs?.meetingLink) event.preventDefault(); }} className={`instructor-class-primary ${!classs?.meetingLink ? "is-disabled" : ""}`}><Video size={18} /> Vào phòng học Google Meet <ArrowRight size={18} /></a>
            <button type="button" className="instructor-class-outline" disabled={!curriculumPath} onClick={() => curriculumPath && navigate(curriculumPath)}><BookOpen size={18} /> Quản lý bài học</button>
          </div>
          <div className="instructor-class-react-mark" aria-hidden="true">⚛</div>
        </section>
        <section className="instructor-class-info">
          <div className="instructor-class-info-title"><h2><Info size={25} /> Thông tin lớp</h2><span className="instructor-class-status">{classs?.status === "open" ? "Đang mở" : classs?.status === "ongoing" ? "Đang học" : classs?.status === "closed" || classs?.status === "closes" ? "Đã đóng" : "Chưa cập nhật"}</span></div>
          <div className="instructor-class-info-list">
            <button type="button" onClick={() => studentsPath && navigate(studentsPath)} disabled={!studentsPath}><Users size={20} /><span><strong>{classs?.currentStudents ?? 0}/{classs?.maxStudents ?? 0}</strong> học viên</span><ArrowRight size={15} /></button>
            <div><CalendarDays size={20} /><span>Khai giảng <strong>{classs?.startDate || "Chưa cập nhật"}</strong></span></div>
            <div><CalendarDays size={20} /><span>Kết thúc <strong>{classs?.endDate || "Chưa cập nhật"}</strong></span></div>
          </div>
        </section>
      </div>

      <div className="instructor-class-main">
        <div className="instructor-class-main-left">
          <nav className="instructor-class-tabs" aria-label="Quản lý lớp">
            {tabs.map(({ id, label, icon: Icon }) => <button type="button" key={id} className={activeTab === id ? "active" : ""} onClick={() => setActiveTab(id)}><Icon size={19} /> {label}</button>)}
          </nav>
          <div className="instructor-class-panels">
            {showLessons && <section className="instructor-class-panel instructor-class-lesson-panel">
              <div className="instructor-class-panel-heading"><span className="instructor-class-panel-icon"><Video size={21} /></span><div><h2>Buổi học đã qua</h2><p>Bản ghi các buổi đã tải lên</p></div><button type="button" className="instructor-class-small-action" disabled={!curriculumPath} onClick={() => curriculumPath && navigate(curriculumPath)}>Quản lý bài học</button></div>
              <div className="instructor-class-card-list">
                {lessonsLoading ? <p className="instructor-class-empty">Đang tải bài học...</p>
                  : lessonsError ? <p className="instructor-class-empty is-error">{lessonsError}</p>
                    : sortedLessons.length ? sortedLessons.slice(0, activeTab === "overview" ? 3 : undefined).map((lesson, index) => <div className="instructor-class-item" key={lesson._id}><span className="instructor-class-item-icon"><Video size={23} /></span><div><small>Buổi {lesson.order ?? index + 1} · Video bài học</small><strong>{lesson.title}</strong></div><button type="button" onClick={() => curriculumPath && navigate(curriculumPath)} disabled={!curriculumPath} aria-label={`Quản lý ${lesson.title}`}><ArrowRight size={18} /></button></div>)
                      : <div className="instructor-class-empty">Chưa có video bài học nào. Tải bản ghi lên trong phần Quản lý bài học.</div>}
              </div>
            </section>}

            {showAssignments && <section className="instructor-class-panel instructor-class-work-panel">
              <div className="instructor-class-panel-heading"><span className="instructor-class-panel-icon"><FileText size={21} /></span><div><h2>Tài liệu & bài tập</h2><p>File và bài giao cho lớp</p></div><button type="button" className="instructor-class-add" onClick={() => setShowUploadModal(true)}><Plus size={16} /> Giao bài / Tải lên</button></div>
              <div className="instructor-class-card-list">
                {assignments.length ? assignments.slice(0, activeTab === "overview" ? 3 : undefined).map((item) => <div className="instructor-class-item" key={item._id}><span className="instructor-class-item-icon is-orange"><FileText size={21} /></span><div><strong>{item.title}</strong><small>{item.deadline ? `Hạn nộp: ${new Date(item.deadline).toLocaleString("vi-VN")}` : "Chưa có hạn nộp"}</small></div>{item.fileUrl && <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" aria-label={`Mở file ${item.title}`}><ArrowRight size={18} /></a>}</div>)
                  : <div className="instructor-class-empty">Chưa có tài liệu hoặc bài tập nào trong lớp.</div>}
                {activeTab === "work" && <div className="instructor-class-mock"><CheckSquare2 size={20} /><div><strong>Quiz của lớp</strong><small>Minh họa giao diện · chưa nối danh sách quiz ở màn này</small></div></div>}
              </div>
            </section>}

            {activeTab === "students" && <section className="instructor-class-panel instructor-class-students-panel"><div className="instructor-class-panel-heading"><span className="instructor-class-panel-icon"><Users size={21} /></span><div><h2>Học viên</h2><p>{classs?.currentStudents ?? 0}/{classs?.maxStudents ?? 0} học viên trong lớp</p></div></div><p className="instructor-class-empty">Danh sách học viên đã có trang quản lý riêng.</p><button type="button" className="instructor-class-add" disabled={!studentsPath} onClick={() => studentsPath && navigate(studentsPath)}>Quản lý học viên <ArrowRight size={16} /></button></section>}
          </div>
        </div>

        <aside className="instructor-class-chat"><div className="instructor-class-chat-heading"><div><h2><MessageCircle size={25} /> Chat lớp</h2><p>Trao đổi nhanh với học viên</p></div><MoreHorizontal size={19} /></div><div className="instructor-class-messages">{message.length ? message.map((msg, index) => <div className="instructor-class-message" key={msg._id || index}><div className="instructor-class-message-meta"><span className="instructor-class-message-avatar">{msg.sender?.name?.charAt(0) || "?"}</span><strong>{msg.sender?.name || "Thành viên"}</strong><time>{msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : ""}</time></div><p>{msg.content}</p></div>) : <p className="instructor-class-empty">Chưa có tin nhắn trong lớp.</p>}</div><div className="instructor-class-chat-input"><input value={chatText} onChange={(event) => setChatText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") sendChat(); }} placeholder="Nhập tin nhắn cho lớp..." aria-label="Tin nhắn cho lớp" /><button type="button" onClick={sendChat} aria-label="Gửi tin nhắn"><Send size={18} /></button></div></aside>
      </div>

      {showUploadModal && <div className="instructor-class-modal-backdrop" onClick={() => setShowUploadModal(false)}><div className="instructor-class-modal" role="dialog" aria-modal="true" aria-labelledby="instructor-upload-title" onClick={(event) => event.stopPropagation()}><div className="instructor-class-modal-heading"><div><h2 id="instructor-upload-title">Giao bài tập / Tải lên</h2><p>Thêm file và hạn nộp cho lớp</p></div><button type="button" onClick={() => setShowUploadModal(false)} aria-label="Đóng"><X size={19} /></button></div><form onSubmit={handsumbit}><label>Tiêu đề<input name="title" value={input.title} onChange={handleInputChange} required /></label><label>Mô tả<textarea name="description" value={input.description} onChange={handleInputChange} rows={3} /></label><label>File đính kèm<input type="file" accept=".pdf,.doc,.docx,.zip,.rar,.png,.jpg" onChange={(event) => setAssfile(event.target.files?.[0] || null)} required />{Assfile && <small>Đã chọn: {Assfile.name}</small>}</label><label>Hạn nộp<input type="datetime-local" name="deadline" value={input.deadline} onChange={handleInputChange} required /></label><div className="instructor-class-modal-actions"><button type="button" onClick={() => setShowUploadModal(false)}>Hủy</button><button type="submit"><Upload size={17} /> Tải lên & giao bài</button></div></form></div></div>}
    </div>
  );
};

export default InstructorClassOverview;
