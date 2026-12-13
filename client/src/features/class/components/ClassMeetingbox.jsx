import StudentClassOverview from "./StudentClassOverview";
import InstructorClassOverview from "./InstructorClassOverview";

const dayLabels = {
  Monday: "Thứ Hai",
  Tuesday: "Thứ Ba",
  Wednesday: "Thứ Tư",
  Thursday: "Thứ Năm",
  Friday: "Thứ Sáu",
  Saturday: "Thứ Bảy",
  Sunday: "Chủ Nhật",
};

const ClassRoom = (props) => {
  const localUser = JSON.parse(localStorage.getItem("userInfor") || "{}");
  const currentUser = props.user || localUser;
  const classs = props.classs;
  const isInstructor =
    currentUser?.role === "instructor" ||
    currentUser?.role === "admin" ||
    (classs?.instructorId?._id &&
      (currentUser?._id || currentUser?.userId) &&
      String(classs.instructorId._id) ===
        String(currentUser._id || currentUser.userId));
  const getDayLabel = (day) => dayLabels[day] || day || "Chưa cập nhật";

  if (isInstructor) {
    return (
      <InstructorClassOverview
        {...props}
        currentUser={currentUser}
        getDayLabel={getDayLabel}
      />
    );
  }

  return (
    <StudentClassOverview
      {...props}
      currentUser={currentUser}
      getDayLabel={getDayLabel}
    />
  );
};

export default ClassRoom;
