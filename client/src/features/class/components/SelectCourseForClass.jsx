import { useState } from "react";
import { ArrowRight, BookOpen, Info, MonitorPlay, Search, Users } from "lucide-react";

const SelectCourseForClass = ({
  courses,
  classes,
  loading,
  error,
  classesLoading,
  classesError,
  navigate,
}) => {
  const [search, setSearch] = useState("");
  const filteredCourses = (courses || []).filter((course) =>
    course.title?.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="w-full space-y-6 px-2 pb-10 md:px-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <MonitorPlay size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 sm:text-3xl">Tạo lớp học</h1>
            <p className="mt-1 text-sm text-slate-500">
              Chọn khóa học trực tuyến để mở lớp mới.
            </p>
          </div>
        </div>
        <span className="w-fit rounded-full bg-orange-100 px-4 py-2 text-xs font-bold text-orange-700">
          Bước 1/2: Chọn khóa học
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm khóa học trực tuyến..."
            className="w-full rounded-2xl border border-orange-100 bg-white/80 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
          />
        </div>
        <span className="text-sm font-semibold text-slate-500">
          Có <strong className="text-orange-600">{filteredCourses.length}</strong> khóa học trực tuyến
        </span>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}
      {classesError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          {classesError} Hệ thống sẽ kiểm tra giới hạn khi bạn tạo lớp.
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-orange-100 bg-white/80 p-8 text-center text-sm text-slate-500">
          Đang tải khóa học trực tuyến...
        </div>
      ) : filteredCourses.length === 0 && !error ? (
        <div className="rounded-3xl border border-orange-100 bg-white/80 px-6 py-12 text-center">
          <BookOpen size={32} className="mx-auto mb-3 text-orange-400" />
          <h2 className="text-lg font-bold text-slate-800">
            {search ? "Không tìm thấy khóa học phù hợp" : "Bạn chưa có khóa học trực tuyến"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {search
              ? "Thử tìm bằng tên khóa học khác."
              : "Hãy tạo khóa học trực tuyến trước khi mở lớp."}
          </p>
          {!search && (
            <button
              type="button"
              onClick={() => navigate("/course/create")}
              className="mt-5 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
              style={{ borderRadius: "9999px" }}
            >
              Tạo khóa học trực tuyến
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCourses.map((course) => {
            const activeCount = classes.filter((item) => {
              const courseId = item.courseId?._id || item.courseId;
              return (
                String(courseId) === String(course._id) &&
                ["open", "ongoing"].includes(item.status)
              );
            }).length;
            const isFull = !classesLoading && !classesError && activeCount >= 4;

            return (
              <div
                key={course._id}
                className="flex flex-col gap-4 rounded-3xl border border-orange-100 bg-white/85 p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="h-40 w-full shrink-0 overflow-hidden rounded-2xl bg-orange-50 sm:h-32 sm:w-44">
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-orange-300">
                      <BookOpen size={36} />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-lg font-bold text-slate-800 sm:text-xl">
                    {course.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                    {course.description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <MonitorPlay size={15} className="text-orange-500" /> Khóa học trực tuyến
                  </span>
                </div>
                <div className="flex shrink-0 flex-col gap-3 sm:items-end">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-slate-600">
                    <Users size={15} className="text-orange-600" />
                    {classesLoading ? "Đang tải số lớp..." : classesError ? "Chưa rõ số lớp" : `${activeCount}/4 lớp đang hoạt động`}
                  </span>
                  <button
                    type="button"
                    disabled={isFull}
                    onClick={() => navigate(`/courses/create/class/${course._id}`)}
                    className={`flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold sm:min-w-48 ${isFull ? "cursor-not-allowed bg-slate-100 text-slate-400" : "bg-orange-500 text-white hover:bg-orange-600"}`}
                    style={{ borderRadius: "9999px" }}
                  >
                    {isFull ? "Đã đạt giới hạn" : "Tạo lớp cho khóa này"}
                    {!isFull && <ArrowRight size={17} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-start gap-3 rounded-2xl bg-orange-100/60 px-5 py-4 text-sm text-slate-600">
        <Info size={18} className="mt-0.5 shrink-0 text-orange-600" />
        Sau khi chọn khóa học, bạn sẽ thiết lập lịch học và sĩ số lớp.
      </div>
    </div>
  );
};

export default SelectCourseForClass;
