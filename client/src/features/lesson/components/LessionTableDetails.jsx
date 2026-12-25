import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ArrowLeft, BookOpen, CheckCircle2, Clock3, Edit3, FileVideo, Filter, Layers3, MoreHorizontal, Play, RotateCcw, Search, Sparkles, Trash2, Video } from "lucide-react";
import usePagination from "../../../shared/hooks/usePagination";
import PaginationForm from "../../../shared/components/PaginationForm";
import "../style/InstructorCurriculum.css";

const getState = (lesson) => {
  if (lesson.normalizationStatus === "READY") return "ready";
  if (lesson.status === "FAILED" || lesson.normalizationStatus === "FAILED") return "failed";
  if (lesson.status === "PROCESSING" || lesson.normalizationStatus === "PROCESSING") return "processing";
  return "pending";
};
const labels = { ready: "Sẵn sàng", processing: "Đang xử lý", pending: "Chờ phân tích", failed: "Cần thử lại" };
const duration = (seconds) => {
  const value = Number(seconds);
  if (!Number.isFinite(value) || value <= 0) return "";
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(Math.floor(value % 60)).padStart(2, "0")}`;
};

const LessionTableLession = ({
  navigate, curriculum, courseId, error, loading, handDelete,
  searchTerm, setSearchTerm, process, handupdatetracrip,
  handRetryNormalization, retryingLessonId, selectedLesson,
  handselectedLesson, activeTab, setActiveTab,
}) => {
  const { dashboard } = useOutletContext();
  const role = dashboard?.role;
  const canManageLessons = role === "instructor" || role === "admin";
  const [statusFilter, setStatusFilter] = useState("all");
  const [openMenuId, setOpenMenuId] = useState(null);
  const counts = curriculum.reduce((acc, lesson) => {
    acc[getState(lesson)] += 1;
    return acc;
  }, { ready: 0, processing: 0, pending: 0, failed: 0 });
  const waitingCount = counts.pending + counts.processing + counts.failed;
  const query = (searchTerm || "").trim().toLowerCase();
  const filtered = curriculum.filter((lesson) =>
    (!query || lesson.title?.toLowerCase().includes(query)) &&
    (statusFilter === "all" || (statusFilter === "waiting" ? getState(lesson) !== "ready" : getState(lesson) === statusFilter)),
  );
  const pagination = usePagination(filtered, 7);
  const activeLesson = selectedLesson && filtered.some((lesson) => lesson._id === selectedLesson._id)
    ? selectedLesson : filtered[0] || null;
  const completion = curriculum.length ? Math.round(counts.ready * 100 / curriculum.length) : 0;
  const openQuiz = (lessonId) => navigate(`/create_quizz/lession/${courseId}`, {
    state: lessonId ? { lessonId } : undefined,
  });
  const analysisAction = (lesson) => {
    if (!canManageLessons) return null;
    if (lesson.status === "PENDING" || lesson.status === "FAILED") return (
      <button type="button" className="ic-action ic-action-secondary" onClick={(event) => {
        event.stopPropagation(); handupdatetracrip(lesson._id);
      }}><RotateCcw size={14} />{lesson.status === "FAILED" ? "Thử lại" : "Phân tích video"}</button>
    );
    if (lesson.status === "TRANSCRIPT_READY" && (!lesson.normalizationStatus || lesson.normalizationStatus === "FAILED")) return (
      <button type="button" className="ic-action ic-action-secondary" disabled={retryingLessonId !== null} onClick={(event) => {
        event.stopPropagation(); handRetryNormalization(lesson._id);
      }}><Sparkles size={14} />{retryingLessonId === lesson._id ? "Đang chuẩn hóa" : "Chuẩn hóa"}</button>
    );
    return null;
  };

  return <main className="ic-page">
    <div className="ic-toolbar">
      <button type="button" className="ic-back" onClick={() => navigate("/instructor/lessons")}><ArrowLeft size={18} /> Quay lại</button>
      {canManageLessons && <div className="ic-heading-actions">
        <button type="button" className="ic-action ic-action-secondary" onClick={() => navigate(`/create_lession/${courseId}`)}>+ Thêm bài học</button>
        <button type="button" className="ic-action ic-action-primary" onClick={() => openQuiz()}><Sparkles size={16} /> Tạo Quiz AI</button>
      </div>}
    </div>
    {role === "admin" && <div className="ic-admin-tabs">
      <button type="button" className={activeTab === "lessons" ? "active" : ""} onClick={() => setActiveTab("lessons")}>Bài học</button>
      <button type="button" onClick={() => setActiveTab("exam_bank")}>Kho đề ôn luyện</button>
    </div>}
    <div className="ic-overview-row">
      <section className="ic-overview-card" aria-label="Tổng quan giáo trình">
        <div className="ic-overview-icon"><FileVideo size={42} /></div>
        <div className="ic-overview-main">
          <h2>Tổng quan giáo trình</h2>
          <div className="ic-overview-stats">
            <span><Layers3 size={18} /><strong>{curriculum.length}</strong> bài học</span>
            <span><CheckCircle2 size={18} /><strong>{counts.ready}</strong> sẵn sàng</span>
            <span><Clock3 size={18} /><strong>{waitingCount}</strong> chờ phân tích</span>
          </div>
          <div className="ic-overview-progress"><span style={{ width: `${completion}%` }} /></div>
          <small>{counts.ready}/{curriculum.length} bài học sẵn sàng ({completion}%)</small>
        </div>
      </section>
      <section className="ic-filter-card" aria-label="Bộ lọc nhanh">
        <h2><Filter size={18} /> Bộ lọc nhanh</h2>
        <div className="ic-filter-buttons">
          <button type="button" className={statusFilter === "all" ? "active" : ""} onClick={() => setStatusFilter("all")}>Tất cả ({curriculum.length})</button>
          <button type="button" className={statusFilter === "ready" ? "active" : ""} onClick={() => setStatusFilter("ready")}>Sẵn sàng ({counts.ready})</button>
          <button type="button" className={statusFilter === "waiting" ? "active" : ""} onClick={() => setStatusFilter("waiting")}>Chờ phân tích ({waitingCount})</button>
        </div>
      </section>
    </div>
    <div className="ic-workspace">
      <section className="ic-list-card" aria-label="Danh sách bài học">
        <div className="ic-list-controls">
          <label className="ic-search"><Search size={17} /><input type="search" value={searchTerm || ""} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Tìm bài học theo tên..." /></label>
          <label className="ic-select"><Filter size={16} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">Tất cả trạng thái</option><option value="ready">Sẵn sàng</option>
            <option value="waiting">Chờ phân tích</option><option value="processing">Đang xử lý</option>
            <option value="pending">Chờ xử lý</option><option value="failed">Cần thử lại</option>
          </select></label>
        </div>
        <div className="ic-lessons">
          {loading ? <p className="ic-empty">Đang tải bài học…</p> : error ? <p className="ic-empty" role="alert">{error}</p> :
            filtered.length === 0 ? <p className="ic-empty">Không tìm thấy bài học phù hợp.</p> :
              pagination.currentData.map((lesson, index) => {
                const state = getState(lesson);
                return <div key={lesson._id} className={`ic-lesson-row ${activeLesson?._id === lesson._id ? "selected" : ""}`}
                  role="button" tabIndex={0} onClick={() => handselectedLesson(lesson)}
                  onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); handselectedLesson(lesson); } }}>
                  <span className="ic-lesson-number">{String((pagination.currentPage - 1) * 7 + index + 1).padStart(2, "0")}</span>
                  <span className="ic-lesson-icon"><Video size={19} /></span>
                  <span className="ic-lesson-name" title={lesson.title}>{lesson.title}</span>
                  <span className={`ic-status ic-status-${state}`}>{labels[state]}</span>
                  <span className="ic-lesson-duration">{duration(lesson.duration) && <><Clock3 size={13} />{duration(lesson.duration)}</>}</span>
                  <span className="ic-row-actions">
                    {analysisAction(lesson)}
                    {canManageLessons && <button type="button" className="ic-action ic-action-quiz" onClick={(event) => { event.stopPropagation(); openQuiz(lesson._id); }}><Sparkles size={13} /> Tạo Quiz</button>}
                    {canManageLessons && <span className="ic-row-menu-wrap">
                      <button type="button" className="ic-icon-button" aria-label={`Tùy chọn ${lesson.title}`} aria-expanded={openMenuId === lesson._id} onClick={(event) => { event.stopPropagation(); setOpenMenuId(openMenuId === lesson._id ? null : lesson._id); }}><MoreHorizontal size={18} /></button>
                      {openMenuId === lesson._id && <span className="ic-row-menu" onClick={(event) => event.stopPropagation()}>
                        <button type="button" onClick={() => navigate(`/update_lession/${lesson._id}`)}><Edit3 size={14} /> Chỉnh sửa</button>
                        <button type="button" className="danger" onClick={() => { setOpenMenuId(null); handDelete(lesson._id); }}><Trash2 size={14} /> Xóa bài học</button>
                      </span>}
                    </span>}
                  </span>
                </div>;
              })}
        </div>
        {filtered.length > 7 && <div className="ic-pagination"><PaginationForm pagination={pagination} itemName="bài học" /></div>}
      </section>
      <aside className="ic-detail-card" aria-label="Chi tiết bài học">
        <h2><BookOpen size={20} /> Chi tiết bài học</h2>
        {activeLesson ? <>
          <div className="ic-detail-title"><h3>{activeLesson.title}</h3><span>Bài học</span></div>
          <div className="ic-video-frame">{activeLesson.videoUrl ?
            <video key={activeLesson._id} controls preload="none" src={activeLesson.videoUrl} /> :
            <div className="ic-video-empty"><Play size={38} /><span>Chưa có video bài học</span></div>}</div>
          <div className="ic-detail-meta"><span className={`ic-status ic-status-${getState(activeLesson)}`}>{labels[getState(activeLesson)]}</span>
            {duration(activeLesson.duration) && <span><Clock3 size={14} /> {duration(activeLesson.duration)}</span>}
            {activeLesson.status === "PROCESSING" && process?.lessionId === activeLesson._id && process?.percent !== undefined && <span>{process.percent}%</span>}
          </div>
          <p className="ic-detail-description">{activeLesson.content || "Chưa có mô tả cho bài học này."}</p>
          {activeLesson.resources?.length > 0 && <div className="ic-resources"><strong>Tài liệu đính kèm</strong>
            {activeLesson.resources.map((resource, index) => <a key={resource.url || index} href={resource.url} target="_blank" rel="noreferrer">{resource.title || "Tải tài liệu"}</a>)}
          </div>}
          <div className="ic-detail-actions">
            {analysisAction(activeLesson)}
            {canManageLessons && <>
              <button type="button" className="ic-action ic-action-secondary" onClick={() => navigate(`/update_lession/${activeLesson._id}`)}><Edit3 size={15} /> Chỉnh sửa</button>
              <button type="button" className="ic-action ic-action-primary" onClick={() => openQuiz(activeLesson._id)}><Sparkles size={15} /> Tạo Quiz</button>
            </>}
          </div>
        </> : <p className="ic-empty">Chọn bài học để xem chi tiết.</p>}
      </aside>
    </div>
  </main>;
};

export default LessionTableLession;
