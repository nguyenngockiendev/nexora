import api from "../../../shared/api/axiosClient";

const CreateQuiz = async (lessionId, data) => {
  const request = await api.post(`/create_quizz/${lessionId}`, data);
  return request;
};
const GetQuizzByid = async (lessonId) => {
  const request = await api.get(`/get_quizz/${lessonId}`);
  return request;
};
const UpdateQuizzByid = async (lessonId, data) => {
  const request = await api.put(`/upadate_quizz/${lessonId}`, data);
  return request;
};
const CreateAttempQuiz = async (lessonId, data) => {
  const request = await api.post(`/create_attemp/quizz/${lessonId}`, data);
  return request;
};
const GetAttemsp = async (lessonId) => {
  const request = await api.get(`/get_attemp/${lessonId}`);
  return request;
};
const GetCourseForQuizz = async (courseId) => {
  const res = await api.get(`instructor/courses-with-lessons/${courseId}`);
  return res;
};
const GetQuizExam = async () => {
  const res = await api.get(`student/quizzes`);
  return res;
};

const GenAIForQuizz = async (lessionId, questionCount) => {
  const res = await api.get(
    `generate/${lessionId}/quizz?questionCount=${questionCount}`,
  );
  return res;
};
const Assessment = async () => {
  const res = await api.get(`/Assessment`);
  return res;
};

const GetRecordedCourses = async () => {
  const res = await api.get(`/instructor/recorded-courses`);
  return res;
};

const ManagerResultQuizz = async (courseId, classId) => {
  const res = await api.get(`/result_quizz/${courseId}`, { params: { classId } });
  return res;
};
const UpdateRetakebyIns = async (quizattempsId, courseId) => {
  const res = await api.patch(`/update_status_Quizz/${quizattempsId}`, {
    courseId: courseId,
  });
  return res;
};

const GetInstructorLiveClasses = async () => {
  const res = await api.get(`/instructor/live-classes`);
  return res;
};

const GetTrackingAssignments = async (classId) => {
  const res = await api.get(`/instructor/assignments-tracking/${classId}`);
  return res;
};

const GradeAssignmentSubmission = async (submissionId, data) => {
  const res = await api.patch(`/instructor/grade-submission/${submissionId}`, data);
  return res;
};
const UpdateQuizzAllAPI = async (quizId) => {
  const res = await api.patch(`/retake_quizz/${quizId}/all`);
  return res;
};

export {
  UpdateQuizzAllAPI,
  GetInstructorLiveClasses,
  GetTrackingAssignments,
  GradeAssignmentSubmission,
  UpdateRetakebyIns,
  ManagerResultQuizz,
  Assessment,
  GetRecordedCourses,
  CreateQuiz,
  GetQuizzByid,
  UpdateQuizzByid,
  CreateAttempQuiz,
  GetAttemsp,
  GetCourseForQuizz,
  GetQuizExam,
  GenAIForQuizz,
};
