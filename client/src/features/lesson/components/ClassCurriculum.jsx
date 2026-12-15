import { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  MoreHorizontal,
  Play,
  Plus,
  RotateCcw,
  Search,
  Video,
  X,
} from "lucide-react";
import usePagination from "../../../shared/hooks/usePagination";
import PaginationForm from "../../../shared/components/PaginationForm";

const getLessonState = (lesson) => {
  if (lesson.status === "FAILED") {
    return { key: "failed", label: "Tạo phụ đề thất bại" };
  }
  if (lesson.status === "PROCESSING") {
    return { key: "processing", label: "Đang phân tích video" };
  }
  if (lesson.status === "PENDING") {
    return { key: "pending", label: "Chờ phân tích video" };
  }
  if (lesson.normalizationStatus === "FAILED") {
    return { key: "failed", label: "Chuẩn hóa thất bại" };
  }
  if (lesson.normalizationStatus === "PROCESSING") {
    return { key: "processing", label: "Đang chuẩn hóa nội dung" };
  }
  if (lesson.normalizationStatus === "READY") {
    return { key: "ready", label: "Sẵn sàng" };
  }
  return { key: "transcript", label: "Đã có phụ đề" };
};

const statusColors = {
  ready: "bg-emerald-50 text-emerald-700",
  processing: "bg-amber-50 text-amber-700",
  failed: "bg-red-50 text-red-700",
  pending: "bg-slate-100 text-slate-600",
  transcript: "bg-blue-50 text-blue-700",
};

const ClassCurriculum = ({
  lessons,
  loading,
  error,
  process,
  selectedLesson,
  retryingLessonId,
  savingOrder,
  role,
  navigate,
  classId,
  courseId,
  onSelectLesson,
  onDelete,
  onAnalyze,
  onRetryNormalization,
  onMoveLesson,
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openMenuId, setOpenMenuId] = useState(null);
  const filteredLessons = lessons.filter((lesson) => {
    const matchesSearch = lesson.title?.toLowerCase().includes(search.trim().toLowerCase());
    const matchesStatus =
      statusFilter === "all" || getLessonState(lesson).key === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const pagination = usePagination(filteredLessons, 7);
  const processingCount = lessons.filter(
    (lesson) => getLessonState(lesson).key === "processing",
  ).length;

  return (
    <div className="w-full space-y-6 px-2 pb-10 md:px-4">
      <button
        type="button"
        onClick={() => navigate(`/live/class/${classId}/item`)}
        className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 hover:text-orange-600"
        style={{ borderRadius: "9999px" }}
      >
        <ArrowLeft size={16} /> Quay lại lớp
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <Video size={27} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 sm:text-3xl">Bài học của lớp</h1>
            <p className="mt-1 text-sm text-slate-500">Video và bản ghi buổi học dành cho lớp này.</p>
          </div>
        </div>
        {role === "instructor" && (
          <button
            type="button"
            onClick={() => navigate(`/create_lession/${courseId}/classes/${classId}`)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600"
            style={{ borderRadius: "9999px" }}
          >
            <Plus size={18} /> Thêm video bài học
          </button>
        )}
      </div>

      {lessons.length > 0 && (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-sm font-bold text-orange-700">
              <Play size={15} /> {lessons.length} bài học
            </span>
            {processingCount > 0 && (
              <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-bold text-amber-700">
                <Clock3 size={15} /> {processingCount} đang xử lý
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm bài học..."
                className="w-full rounded-full border border-slate-200 bg-white/80 py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none focus:border-orange-300 sm:w-64"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-full border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-orange-300"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="ready">Sẵn sàng</option>
              <option value="processing">Đang xử lý</option>
              <option value="transcript">Đã có phụ đề</option>
              <option value="pending">Chờ xử lý</option>
              <option value="failed">Thất bại</option>
            </select>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl border border-orange-100 bg-white/80 p-10 text-center text-sm text-slate-500">
          Đang tải bài học của lớp...
        </div>
      ) : error ? (
        <div role="alert" className="rounded-3xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error}
        </div>
      ) : lessons.length === 0 ? (
        <div className="rounded-3xl border border-orange-100 bg-white/85 px-6 py-16 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <Video size={30} />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Lớp chưa có video bài học</h2>
          <p className="mt-2 text-sm text-slate-500">
            Tải bản ghi buổi học lên để học viên có thể xem lại.
          </p>
          {role === "instructor" && (
            <button
              type="button"
              onClick={() => navigate(`/create_lession/${courseId}/classes/${classId}`)}
              className="mt-6 rounded-full bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600"
              style={{ borderRadius: "9999px" }}
            >
              Thêm video đầu tiên
            </button>
          )}
        </div>
      ) : filteredLessons.length === 0 ? (
        <div className="rounded-3xl border border-orange-100 bg-white/85 p-10 text-center text-sm text-slate-500">
          Không tìm thấy bài học phù hợp.
        </div>
      ) : (
        <div className="space-y-4">
          {pagination.currentData.map((lesson) => {
            const state = getLessonState(lesson);
            const isFirst = lesson._id === lessons[0]?._id;
            const isLast = lesson._id === lessons.at(-1)?._id;
            const percent = process?.lessionId === lesson._id ? process.percent : null;
            const canAnalyze = lesson.status === "PENDING" || lesson.status === "FAILED";
            const canNormalize =
              lesson.status === "TRANSCRIPT_READY" &&
              (!lesson.normalizationStatus || lesson.normalizationStatus === "FAILED");

            return (
              <div
                key={lesson._id}
                className="flex flex-col gap-4 rounded-3xl border border-orange-100 bg-white/90 p-4 shadow-sm md:flex-row md:items-center"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-sm font-black text-orange-700">
                  {String(lesson.order || lessons.indexOf(lesson) + 1).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectLesson(lesson._id)}
                  className="flex h-28 w-full shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 text-white md:w-40"
                  aria-label={`Xem trước ${lesson.title}`}
                >
                  <Play size={27} className="text-orange-300" />
                </button>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold text-slate-800">{lesson.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                    {lesson.content || "Video bài học của lớp."}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusColors[state.key]}`}>
                      {state.label}
                    </span>
                    {Number.isFinite(percent) && lesson.status === "PROCESSING" && (
                      <span className="text-xs font-semibold text-amber-700">{percent}%</span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {role === "instructor" && canAnalyze && (
                    <button
                      type="button"
                      onClick={() => onAnalyze(lesson._id)}
                      className="inline-flex items-center gap-2 rounded-full border border-orange-300 px-4 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50"
                      style={{ borderRadius: "9999px" }}
                    >
                      <RotateCcw size={15} /> {lesson.status === "FAILED" ? "Thử lại" : "Phân tích video"}
                    </button>
                  )}
                  {role === "instructor" && canNormalize && (
                    <button
                      type="button"
                      disabled={retryingLessonId !== null}
                      onClick={() => onRetryNormalization(lesson._id)}
                      className="rounded-full border border-orange-300 px-4 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
                      style={{ borderRadius: "9999px" }}
                    >
                      {retryingLessonId === lesson._id ? "Đang chuẩn hóa..." : "Chuẩn hóa nội dung"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectLesson(lesson._id)}
                    className="rounded-full border border-orange-300 px-4 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50"
                    style={{ borderRadius: "9999px" }}
                  >
                    Xem trước
                  </button>
                  {role === "instructor" && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenMenuId(openMenuId === lesson._id ? null : lesson._id)}
                        className="rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                        aria-label={`Tùy chọn cho ${lesson.title}`}
                      >
                        <MoreHorizontal size={19} />
                      </button>
                      {openMenuId === lesson._id && (
                        <div className="absolute right-0 top-11 z-20 w-44 rounded-2xl border border-orange-100 bg-white p-1.5 shadow-xl">
                          <button
                            type="button"
                            onClick={() => navigate(`/update_lession/${lesson._id}`)}
                            className="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-orange-50"
                          >
                            Chỉnh sửa bài
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/create_quizz/class/${courseId}`)}
                            className="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-orange-50"
                          >
                            Tạo Quiz AI
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDelete(lesson._id);
                            }}
                            className="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Xóa khỏi lớp
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  {role === "instructor" && (
                    <div className="flex flex-col gap-1 border-l border-slate-100 pl-2">
                      <button
                        type="button"
                        disabled={savingOrder || isFirst}
                        onClick={() => onMoveLesson(lesson._id, -1)}
                        className="rounded-lg p-1 text-slate-600 hover:bg-orange-50 disabled:opacity-30"
                        aria-label="Đưa bài lên"
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button
                        type="button"
                        disabled={savingOrder || isLast}
                        onClick={() => onMoveLesson(lesson._id, 1)}
                        className="rounded-lg p-1 text-slate-600 hover:bg-orange-50 disabled:opacity-30"
                        aria-label="Đưa bài xuống"
                      >
                        <ArrowDown size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {filteredLessons.length > 7 && (
            <PaginationForm pagination={pagination} itemName="bài học" />
          )}
        </div>
      )}

      {selectedLesson && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => onSelectLesson(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h3 className="m-0 text-lg font-bold text-slate-800">{selectedLesson.title}</h3>
              <button
                type="button"
                onClick={() => onSelectLesson(null)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Đóng xem trước"
              >
                <X size={20} />
              </button>
            </div>
            <div className="grid gap-5 p-5 md:grid-cols-5">
              <div className="md:col-span-3">
                {selectedLesson.videoUrl ? (
                  <video
                    controls
                    src={selectedLesson.videoUrl}
                    className="aspect-video w-full rounded-2xl bg-black"
                  />
                ) : (
                  <div className="flex aspect-video items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Video size={32} />
                  </div>
                )}
              </div>
              <div className="space-y-4 md:col-span-2">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <span className="text-xs font-semibold text-slate-400">Trạng thái bài học</span>
                  <p className="mb-0 mt-2 flex items-center gap-2 text-sm font-bold text-slate-700">
                    <CheckCircle2 size={16} className="text-orange-500" />
                    {getLessonState(selectedLesson).label}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <BookOpen size={15} /> Nội dung bài học
                  </span>
                  <p className="mb-0 mt-2 text-sm text-slate-600">
                    {selectedLesson.content || "Chưa có mô tả nội dung cho bài học này."}
                  </p>
                </div>
                {selectedLesson.resources?.length > 0 && (
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                      <FileText size={15} /> Tài liệu đính kèm
                    </span>
                    {selectedLesson.resources.map((resource, index) => (
                      <a
                        key={index}
                        href={resource.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 block truncate text-sm font-semibold text-orange-600"
                      >
                        {resource.title || "Tải tài liệu đính kèm"}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassCurriculum;
