import api from "../../../shared/api/axiosClient";

const getVoucherPreviewAPI = async (data, signal) => {
  const res = await api.post("/vouchers_preview", data, { signal });
  return res;
};
const getVoucherforCourseAPI = async (courseIds, signal) => {
  const res = await api.get("/vouchers/available", {
    params: { courseIds: courseIds.join(",") },
    signal,
  });
  return res;
};
export { getVoucherPreviewAPI,getVoucherforCourseAPI };
