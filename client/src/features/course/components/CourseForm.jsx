import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Loader2,
  Radio,
  Search,
  Star,
  Trophy,
  Video,
} from "lucide-react";
import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useCart } from "../../cart/hooks/useCart";
import "./CourseForm.css";

const fallbackImage = (isLive) =>
  isLive
    ? "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000&q=80"
    : "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1000&q=80";

const courseRoute = (course) =>
  course?.type === "recorded"
    ? `/courses-all/details/recorded/${course._id}`
    : `/courses-all/details/class/live/${course._id}`;

const coursePrice = (price) =>
  Number(price || 0) === 0
    ? "Miễn phí"
    : `${Number(price).toLocaleString("vi-VN")} đ`;

const CoursesForm = ({
  courses = [],
  rawCourses = [],
  loading,
  paymentloading,
  setSearch,
  setFilter,
  navigate,
  errorPayment,
  messagepayment,
  setStar,
  setPrice,
  mode,
  courseType = "all",
  setCourseType,
}) => {
  const { addToCart } = useCart();
  const reduceMotion = useReducedMotion();

  const counts = useMemo(() => {
    const list = rawCourses.length ? rawCourses : courses;
    return {
      live: list.filter((course) => course?.type === "live").length,
      recorded: list.filter((course) => course?.type === "recorded").length,
      free: list.filter((course) => Number(course?.price || 0) === 0).length,
      topRated: list.filter((course) => Number(course?.rattingforcoure || 0) >= 4.5).length,
    };
  }, [rawCourses, courses]);

  const { featuredCourse, remainingCourses } = useMemo(() => {
    if (!courses.length) return { featuredCourse: null, remainingCourses: [] };
    const sorted = [...courses].sort(
      (a, b) => Number(b.rattingforcoure || 0) - Number(a.rattingforcoure || 0),
    );
    return { featuredCourse: sorted[0], remainingCourses: sorted.slice(1) };
  }, [courses]);

  const visibleCourses = featuredCourse ? remainingCourses : courses;
  const featureTiles = [
    {
      key: "live",
      title: "Lớp Học Live",
      subtitle: "Tương tác trực tiếp",
      badge: counts.live ? `${counts.live} lớp` : null,
      Icon: Radio,
    },
    {
      key: "recorded",
      title: "Video Bài Giảng",
      subtitle: "Học theo lộ trình",
      badge: counts.recorded ? `${counts.recorded} khóa` : null,
      Icon: Video,
    },
    {
      key: "free",
      title: "Học Thử 0đ",
      subtitle: "Bắt đầu ngay",
      badge: "Miễn phí",
      Icon: CheckCircle2,
    },
    {
      key: "top_rated",
      title: "Đánh Giá Cao",
      subtitle: "Học viên tin dùng",
      badge: "4.5+ ★",
      Icon: Star,
    },
  ];

  const enter = reduceMotion
    ? {}
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="course-showcase">
      <div className="course-showcase-inner">
        {featuredCourse && (
          <div className="course-showcase-top">
            <motion.section
              className="course-showcase-hero keep-dark"
              {...enter}
              transition={{ duration: 0.55, ease: "easeOut" }}
            >
              <div
                className="course-showcase-hero-image"
                style={{
                  backgroundImage: `url("${featuredCourse.thumbnail?.trim() || fallbackImage(featuredCourse.type === "live")}")`,
                }}
              />
              <div className="course-showcase-hero-shade" />
              <div className="course-showcase-hero-content">
                <div className="course-showcase-badges">
                  <span className="course-showcase-badge course-showcase-badge-gold">
                    <Trophy size={14} /> ĐÁNH GIÁ CAO NHẤT
                  </span>
                  <span className="course-showcase-badge course-showcase-badge-orange">
                    {featuredCourse.type === "live" ? <Radio size={14} /> : <Video size={14} />}
                    {featuredCourse.type === "live" ? "TRỰC TUYẾN" : "VIDEO BÀI GIẢNG"}
                  </span>
                </div>
                <div className="course-showcase-hero-main">
                  <div className="course-showcase-hero-rating">
                    <Star size={17} fill="currentColor" />
                    {Number(featuredCourse.rattingforcoure || 5).toFixed(1)}
                    <span>({featuredCourse.Rattingleng || 0} đánh giá)</span>
                  </div>
                  <h1>{featuredCourse.title || "Khóa học nổi bật"}</h1>
                  <div className="course-showcase-hero-meta">
                    <Clock3 size={17} />
                    <span>{featuredCourse.category || featuredCourse.level || "Tổng quát"}</span>
                    <span>·</span>
                    <span>{featuredCourse.instructor || "Giảng viên chuyên môn"}</span>
                  </div>
                  <div className="course-showcase-hero-bottom">
                    <div>
                      <span className="course-showcase-price-label">HỌC PHÍ ƯU ĐÃI</span>
                      <strong>{coursePrice(featuredCourse.price)}</strong>
                    </div>
                    <div className="course-showcase-hero-actions">
                      <motion.button
                        type="button"
                        className="course-showcase-primary"
                        disabled={paymentloading}
                        whileHover={reduceMotion ? undefined : { y: -2 }}
                        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                        onClick={() => navigate(courseRoute(featuredCourse))}
                      >
                        Chi tiết khóa học →
                      </motion.button>
                      {mode !== "mine" && featuredCourse.type !== "live" && !featuredCourse.isRecode && (
                        <button
                          type="button"
                          className="course-showcase-outline"
                          onClick={() => addToCart(featuredCourse)}
                        >
                          Thêm vào giỏ
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>

            <div className="course-showcase-tiles">
              {featureTiles.map(({ key, title, subtitle, badge, Icon }, index) => (
                <motion.button
                  key={key}
                  type="button"
                  className={`course-showcase-tile course-showcase-tile-${key}${courseType === key ? " is-active" : ""}`}
                  aria-pressed={courseType === key}
                  style={{ rotate: [-1.5, 1, -0.7, 1.2][index] }}
                  onClick={() => setCourseType?.(courseType === key ? "all" : key)}
                  {...enter}
                  transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.08 + index * 0.07 }}
                  whileHover={reduceMotion ? undefined : { y: -5 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                >
                  <span className="course-showcase-tile-top">
                    <span className="course-showcase-tile-icon"><Icon size={23} /></span>
                    {badge && <span className="course-showcase-tile-badge">{badge}</span>}
                  </span>
                  <span className="course-showcase-tile-text">
                    <strong>{title}</strong>
                    <small>{subtitle}</small>
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        <div className={`course-showcase-toolbar${featuredCourse ? " has-hero" : ""}`}>
          <label className="course-showcase-search">
            <Search size={22} />
            <input
              type="search"
              aria-label="Tìm kiếm khóa học"
              placeholder="Tìm kiếm khóa học, kỹ năng, giảng viên..."
              onChange={(event) => setSearch?.(event.target.value)}
            />
          </label>
          <div className="course-showcase-selects">
            <label>
              <select aria-label="Lọc theo cấp độ" onChange={(event) => setFilter?.(event.target.value)}>
                <option value="All Courses">Tất cả cấp độ</option>
                <option value="beginner">Cơ bản</option>
                <option value="intermediate">Trung cấp</option>
                <option value="advanced">Nâng cao</option>
              </select>
              <ChevronDown size={15} />
            </label>
            <label>
              <select aria-label="Lọc theo đánh giá" onChange={(event) => setStar?.(event.target.value)}>
                <option value="all">Đánh giá: Tất cả</option>
                <option value="4.5">4.5+ Sao</option>
                <option value="4.0">4.0+ Sao</option>
              </select>
              <ChevronDown size={15} />
            </label>
            <label>
              <select aria-label="Sắp xếp theo giá" onChange={(event) => setPrice?.(event.target.value)}>
                <option value="all">Giá: Tất cả</option>
                <option value="price-asc">Giá: Thấp đến cao</option>
                <option value="price-desc">Giá: Cao đến thấp</option>
              </select>
              <ChevronDown size={15} />
            </label>
          </div>
        </div>

        {(messagepayment || errorPayment) && (
          <div className="course-showcase-notices">
            {messagepayment && (
              <div className={messagepayment === "payment failed!" ? "is-error" : "is-success"}>
                {messagepayment === "payment failed!" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                {messagepayment}
              </div>
            )}
            {errorPayment && <div className="is-error"><AlertCircle size={18} />{errorPayment}</div>}
          </div>
        )}

        <div className="course-showcase-heading">
          <h2><span className="course-showcase-accent" aria-hidden="true" />Danh sách khóa học</h2>
          <div>
            {courseType !== "all" && (
              <button type="button" onClick={() => setCourseType?.("all")}>
                Bỏ lọc {courseType === "live" ? "lớp live" : courseType === "recorded" ? "video" : courseType === "free" ? "miễn phí" : "đánh giá"} ×
              </button>
            )}
            <span>{courses.length} khóa học</span>
          </div>
        </div>

        {loading && <div className="course-showcase-loading"><Loader2 size={27} className="animate-spin" /> Đang tải danh sách khóa học...</div>}

        {!loading && visibleCourses.length > 0 && (
          <div className="course-showcase-grid">
            {visibleCourses.map((course, index) => {
              const isLive = course.type === "live";
              return (
                <motion.article
                  key={course._id}
                  className="course-showcase-card"
                  {...enter}
                  transition={{ duration: 0.4, delay: reduceMotion ? 0 : Math.min(index * 0.05, 0.2) }}
                  whileHover={reduceMotion ? undefined : { y: -5 }}
                >
                  <div className="course-showcase-card-image">
                    <img
                      src={course.thumbnail?.trim() || fallbackImage(isLive)}
                      alt={course.title || "Ảnh khóa học"}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = fallbackImage(isLive);
                      }}
                    />
                    <span className="course-showcase-card-type">
                      {isLive ? <Radio size={13} /> : <Video size={13} />}
                      {isLive ? "TRỰC TUYẾN" : "VIDEO BÀI GIẢNG"}
                    </span>
                  </div>
                  <div className="course-showcase-card-body">
                    <h3 title={course.title}>{course.title || "Khóa học"}</h3>
                    <div className="course-showcase-card-meta">
                      <Clock3 size={14} />
                      <span>{course.category || course.level || "Tổng quát"}</span>
                      <span>·</span>
                      <span className="course-showcase-instructor">{course.instructor || "Giảng viên chuyên môn"}</span>
                    </div>
                    <div className="course-showcase-card-facts">
                      <span><Star size={16} fill="currentColor" /> {Number(course.rattingforcoure || 5).toFixed(1)} <span className="course-showcase-reviews">| {course.Rattingleng || 0} Đánh giá</span></span>
                      <strong>{coursePrice(course.price)}</strong>
                    </div>
                    <div className="course-showcase-card-actions">
                      {mode !== "mine" && !isLive && !course.isRecode && (
                        <button type="button" className="course-showcase-cart" onClick={() => addToCart(course)}>Thêm giỏ</button>
                      )}
                      {mode === "mine" && isLive && (
                        <button type="button" className="course-showcase-cart" onClick={() => navigate(`/create-class/${course._id}`)}>+ Tạo lớp</button>
                      )}
                      <button
                        type="button"
                        className="course-showcase-card-detail"
                        disabled={paymentloading}
                        onClick={() => navigate(courseRoute(course))}
                      >
                        Chi tiết
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {!loading && courses.length === 0 && (
          <div className="course-showcase-empty">
            <Search size={34} />
            <h3>Không tìm thấy khóa học nào</h3>
            <p>Hãy thử từ khóa khác hoặc điều chỉnh bộ lọc.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesForm;
