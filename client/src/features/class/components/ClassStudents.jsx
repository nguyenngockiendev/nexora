import { useState } from "react";
import {
  ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Eye, Mail,
  Search, Trash2, UserCheck, UserPlus, Users, UserX, X,
} from "lucide-react";
import "./ClassStudents.css";

const PAGE_SIZE = 8;

const getStudentId = (item) => String(item?.userId?._id || item?._id || "");
const formatDate = (value) => value
  ? new Date(value).toLocaleDateString("vi-VN")
  : "Chưa cập nhật";

const StudentAvatar = ({ item, large = false }) => (
  <span className={`class-students-avatar ${large ? "is-large" : ""}`}>
    {item?.userId?.avatar
      ? <img src={item.userId.avatar} alt="" />
      : <span>{item?.userId?.name?.charAt(0)?.toUpperCase() || "H"}</span>}
    {item?.status === "active" && <i aria-label="Đang học" />}
  </span>
);

const ClassStudents = ({
  liststudents, error, loading, handremoveStudent, handRestoreStudent,
  navigate, className: classTitle,
}) => {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const active = Array.isArray(liststudents?.student) ? liststudents.student : [];
  const inactive = Array.isArray(liststudents?.studentinactive) ? liststudents.studentinactive : [];
  const allStudents = [...active, ...inactive];
  const source = filter === "active" ? active : filter === "inactive" ? inactive : allStudents;
  const query = search.trim().toLocaleLowerCase("vi-VN");
  const filtered = source.filter((item) =>
    !query || [item?.userId?.name, item?.userId?.email].some((value) =>
      value?.toLocaleLowerCase("vi-VN").includes(query),
    ),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const selected = filtered.find((item) => getStudentId(item) === selectedId) || pageItems[0] || null;

  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
    setSelectedId(null);
  };

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
    setSelectedId(null);
  };

  const openDetails = (item) => {
    setSelectedId(getStudentId(item));
    setDetailsOpen(true);
  };

  return (
    <div className="class-students-page">
      <header className="class-students-header">
        <div><h1>Quản lý học viên</h1><p>{classTitle ? `${classTitle} · ` : ""}Theo dõi thành viên lớp</p></div>
        <button type="button" className="class-students-back" onClick={() => navigate(-1)}><ArrowLeft size={19} /> Quay lại lớp học</button>
      </header>

      <section className="class-students-stats" aria-label="Thống kê học viên">
        <div className="class-students-stat"><span className="class-students-stat-icon is-blue"><Users size={29} /></span><div><p>Tổng học viên</p><strong>{liststudents?.totalStudents ?? 0}</strong></div></div>
        <div className="class-students-stat"><span className="class-students-stat-icon is-green"><UserCheck size={29} /></span><div><p>Đang học</p><strong>{liststudents?.activeStudents ?? 0}</strong></div></div>
        <div className="class-students-stat"><span className="class-students-stat-icon is-rose"><UserX size={29} /></span><div><p>Đã rời lớp</p><strong>{liststudents?.inactiveStudents ?? 0}</strong></div></div>
      </section>

      <div className="class-students-workspace">
        <section className="class-students-list" aria-labelledby="class-students-list-title">
          <div className="class-students-toolbar">
            <h2 id="class-students-list-title"><span><Users size={24} /></span> Danh sách học viên</h2>
            <div className="class-students-tools">
              <label className="class-students-search"><Search size={19} /><input value={search} onChange={(event) => changeSearch(event.target.value)} placeholder="Tìm tên hoặc email..." aria-label="Tìm học viên" /></label>
              <div className="class-students-filters" aria-label="Lọc học viên">
                <button type="button" className={filter === "all" ? "active" : ""} onClick={() => changeFilter("all")}>Tất cả <b>{liststudents?.totalStudents ?? 0}</b></button>
                <button type="button" className={filter === "active" ? "active" : ""} onClick={() => changeFilter("active")}>Đang học <b>{liststudents?.activeStudents ?? 0}</b></button>
                <button type="button" className={filter === "inactive" ? "active" : ""} onClick={() => changeFilter("inactive")}>Đã rời lớp <b>{liststudents?.inactiveStudents ?? 0}</b></button>
              </div>
            </div>
          </div>

          <div className="class-students-table-scroll">
            <div className="class-students-table">
              <div className="class-students-table-head"><span>Học viên</span><span>Email</span><span>Ngày tham gia</span><span>Trạng thái</span><span>Thao tác</span></div>
              {loading ? <div className="class-students-empty">Đang tải danh sách học viên...</div>
                : error ? <div role="alert" className="class-students-empty is-error">{error}</div>
                  : pageItems.length ? pageItems.map((item) => <div className={`class-students-row ${selected && getStudentId(selected) === getStudentId(item) ? "is-selected" : ""}`} key={item._id} onClick={() => setSelectedId(getStudentId(item))}>
                    <div className="class-students-name"><StudentAvatar item={item} /><strong>{item?.userId?.name || "Học viên"}</strong></div>
                    <span className="class-students-cell-email">{item?.userId?.email || "Chưa cập nhật"}</span>
                    <span>{formatDate(item?.createdAt)}</span>
                    <span><b className={`class-students-status ${item?.status === "active" ? "is-active" : "is-inactive"}`}>{item?.status === "active" ? "Đang học" : "Đã rời lớp"}</b></span>
                    <span className="class-students-row-actions"><button type="button" onClick={(event) => { event.stopPropagation(); openDetails(item); }} aria-label={`Xem chi tiết ${item?.userId?.name || "học viên"}`} title="Xem chi tiết"><Eye size={18} /></button>{item?.status === "active" ? <button type="button" onClick={(event) => { event.stopPropagation(); handremoveStudent(item); }} aria-label={`Đưa ${item?.userId?.name || "học viên"} ra khỏi lớp`} title="Đưa ra khỏi lớp"><Trash2 size={17} /></button> : <button type="button" onClick={(event) => { event.stopPropagation(); handRestoreStudent(item); }} aria-label={`Khôi phục ${item?.userId?.name || "học viên"}`} title="Khôi phục"><UserPlus size={17} /></button>}</span>
                  </div>) : <div className="class-students-empty">{query ? "Không tìm thấy học viên phù hợp." : filter === "inactive" ? "Chưa có học viên nào rời lớp." : "Chưa có học viên trong nhóm này."}</div>}
            </div>
          </div>
          {totalPages > 1 && <div className="class-students-pagination"><span>Hiển thị {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} trên {filtered.length} học viên</span><div><button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label="Trang trước"><ChevronLeft size={18} /></button><strong>{currentPage} / {totalPages}</strong><button type="button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} aria-label="Trang sau"><ChevronRight size={18} /></button></div></div>}
        </section>

        <aside className="class-students-profile" aria-label="Thông tin học viên được chọn">
          <h2><span>ⓘ</span> Thông tin học viên</h2>
          {selected ? <><div className="class-students-profile-main"><StudentAvatar item={selected} large /><strong>{selected?.userId?.name || "Học viên"}</strong></div><div className="class-students-profile-lines"><p><Mail size={18} /><span>{selected?.userId?.email || "Chưa cập nhật"}</span></p><p><CalendarDays size={18} /><span>Ngày tham gia: <strong>{formatDate(selected?.createdAt)}</strong></span></p><p><UserCheck size={18} /><span>Trạng thái: <b className={`class-students-status ${selected.status === "active" ? "is-active" : "is-inactive"}`}>{selected.status === "active" ? "Đang học" : "Đã rời lớp"}</b></span></p></div><button type="button" className="class-students-profile-action" onClick={() => setDetailsOpen(true)}><Eye size={18} /> Xem chi tiết</button></> : <p className="class-students-profile-empty">Chọn một học viên trong danh sách để xem nhanh thông tin.</p>}
        </aside>
      </div>

      {detailsOpen && selected && <div className="class-students-modal-backdrop" onClick={() => setDetailsOpen(false)}><div className="class-students-modal" role="dialog" aria-modal="true" aria-labelledby="student-detail-title" onClick={(event) => event.stopPropagation()}><button type="button" className="class-students-modal-close" onClick={() => setDetailsOpen(false)} aria-label="Đóng"><X size={19} /></button><StudentAvatar item={selected} large /><h2 id="student-detail-title">{selected?.userId?.name || "Học viên"}</h2><b className={`class-students-status ${selected.status === "active" ? "is-active" : "is-inactive"}`}>{selected.status === "active" ? "Đang học" : "Đã rời lớp"}</b><dl><div><dt>Email</dt><dd>{selected?.userId?.email || "Chưa cập nhật"}</dd></div><div><dt>Số điện thoại</dt><dd>{selected?.userId?.phone || "Chưa cập nhật"}</dd></div><div><dt>Ngày tham gia</dt><dd>{formatDate(selected?.createdAt)}</dd></div></dl><button type="button" className="class-students-modal-done" onClick={() => setDetailsOpen(false)}>Đóng</button></div></div>}
    </div>
  );
};

export default ClassStudents;
