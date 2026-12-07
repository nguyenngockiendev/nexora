import { useCallback, useState } from "react";
import { getVoucherforCourseAPI, getVoucherPreviewAPI } from "../api/cart-api";

const useCartPreview = () => {
  const [voucherPreview, setVoucherPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [arrvoucher, setarrvoucher] = useState([]);
  const [error, setError] = useState(null);
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState(null);

  const GetVoucherPreview = useCallback(async (data, signal) => {
    try {
      setLoading(true);
      setError(null);
      setVoucherPreview(null);
      const response = await getVoucherPreviewAPI(data, signal);
      if (signal?.aborted) return;
      setVoucherPreview(response.data);
      return response;
    } catch (error) {
      if (signal?.aborted) return;
      const msg =
        error.response?.data?.message || error?.message || "Lỗi server";

      setError(msg);
      return { success: false, message: msg };
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);
  const clearVoucherPreview = useCallback(() => {
    setVoucherPreview(null);
    setError(null);
  }, []);
  const getVoucherforCourse = useCallback(async (arrCourse, signal) => {
    try {
      setVoucherError(null);
      setarrvoucher([]);
      setVoucherLoading(false);
      if (!Array.isArray(arrCourse) || arrCourse.length === 0) {
        return;
      }
      setVoucherLoading(true);
      const result = await getVoucherforCourseAPI(arrCourse, signal);
      if (signal?.aborted) return;
      setarrvoucher(Array.isArray(result.data) ? result.data : []);
      return result;
    } catch (error) {
      if (signal?.aborted) return;
      const msg =
        error.response?.data?.message ||
        "Không tải được danh sách mã giảm giá.";
      setVoucherError(msg);
      return { success: false, message: msg };
    } finally {
      if (!signal?.aborted) setVoucherLoading(false);
    }
  }, []);

  return {
    voucherPreview,
    loading,
    error,
    arrvoucher,
    voucherLoading,
    voucherError,
    GetVoucherPreview,
    clearVoucherPreview,
    getVoucherforCourse,
  };
};
export default useCartPreview;
