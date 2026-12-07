import CartView from "../components/CartView";
import { useCart } from "../hooks/useCart";
import usePayment from "../../payment/hooks/usePayment";

import { useCallback, useEffect, useState } from "react";
import useShareSocket from "../../../shared/hooks/useSocket";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import useCartPreview from "../hooks/useCartPreview";
import { orderHistory } from "../../payment/api/payment-api";

const CartPage = () => {
  const { cartItems, removeFromCart, clearCart, totalPrice } = useCart();
  const { qrpayment, payment, loading: paymentLoading } = usePayment();
  const {
    arrvoucher,
    getVoucherforCourse,
    voucherLoading,
    voucherError,
    voucherPreview,
    error: previewError,
    GetVoucherPreview,
    clearVoucherPreview,
  } = useCartPreview();
  const [selectedVouchers, setSelectedVouchers] = useState({});
  const [searchParams] = useSearchParams();
  const retryOrderId = searchParams.get("retryOrderId");
  const [retryItems, setRetryItems] = useState([]);
  const [retryLoading, setRetryLoading] = useState(Boolean(retryOrderId));
  const socket = useShareSocket();
  const navigate = useNavigate();
  const items = retryOrderId ? retryItems : cartItems;
  const currentTotal = retryOrderId
    ? items.reduce((total, item) => total + Number(item.price || 0), 0)
    : totalPrice;

  useEffect(() => {
    if (!retryOrderId) return;
    let active = true;
    orderHistory()
      .then((orders) => {
        if (!active) return;
        const previousOrder = orders.find((item) => item._id === retryOrderId);
        if (!previousOrder || previousOrder.status !== "failed") {
          toast.error("Đơn hàng chưa sẵn sàng để thanh toán lại.");
          navigate("/payment_History");
          return;
        }
        const previousItems = previousOrder.items.map((item) => ({
          _id: item._id,
          courseId: item.courseId?._id,
          classId: item.classId?._id || item.classId || null,
          type: item.type,
          title: item.courseId?.title,
          thumbnail: item.courseId?.thumbnail,
          instructor: item.courseId?.instructor?.name,
          price: item.price,
        }));
        if (previousItems.some((item) => !item.courseId)) {
          toast.error("Một khóa học trong đơn cũ không còn tồn tại.");
          navigate("/payment_History");
          return;
        }
        setRetryItems(previousItems);
        setSelectedVouchers({});
      })
      .catch(() => {
        if (active) {
          toast.error("Không tải được đơn hàng để thanh toán lại.");
          navigate("/payment_History");
        }
      })
      .finally(() => {
        if (active) setRetryLoading(false);
      });
    return () => { active = false; };
  }, [retryOrderId, navigate]);

  const idCourses = [...new Set(items.map(
    (item) => item.courseId?._id || item.courseId || item._id,
  ))].join(",");
  useEffect(() => {
    const controller = new AbortController();
    getVoucherforCourse(idCourses ? idCourses.split(",") : [], controller.signal);
    return () => controller.abort();
  }, [idCourses, getVoucherforCourse]);

  const cartVouchers = {};
  for (const item of items) {
    const courseId = item.courseId?._id || item.courseId || item._id;
    cartVouchers[item._id] = Number(item.price) === 0 ? [] : arrvoucher.filter((voucher) =>
      Array.isArray(voucher.applicableCourses) &&
      (voucher.applicableCourses.length === 0 ||
        voucher.applicableCourses.some((id) => String(id) === String(courseId))) &&
      !Object.entries(selectedVouchers).some(
        ([itemId, selected]) => itemId !== item._id && selected?.code === voucher.code,
      ),
    );
  }
  const selectedVoucherCount = items.filter(
    (item) => selectedVouchers[item._id],
  ).length;

  useEffect(() => {
    if (items.length === 0 || (!retryOrderId && selectedVoucherCount === 0)) {
      clearVoucherPreview();
      return;
    }
    const controller = new AbortController();
    const previewItems = items.map((item) => ({
      courseId: item.courseId?._id || item.courseId || item._id,
      classId: item.classId?._id || item.classId || null,
      type: item.type,
      voucherCode: selectedVouchers[item._id]?.code || null,
    }));
    GetVoucherPreview({ items: previewItems }, controller.signal);
    return () => controller.abort();
  }, [items, retryOrderId, selectedVouchers, selectedVoucherCount, GetVoucherPreview, clearVoucherPreview]);

  const handleSelectVoucher = (itemId, voucher) => {
    setSelectedVouchers((previous) => ({ ...previous, [itemId]: voucher }));
  };
  const handleRemoveVoucher = (itemId) => {
    setSelectedVouchers((previous) => {
      const next = { ...previous };
      delete next[itemId];
      return next;
    });
  };
  const handleRemoveItem = (itemId) => {
    handleRemoveVoucher(itemId);
    if (retryOrderId) {
      setRetryItems((previous) => previous.filter((item) => item._id !== itemId));
    } else {
      removeFromCart(itemId);
    }
  };
  const handleClearCart = () => {
    setSelectedVouchers({});
    if (retryOrderId) navigate("/cart");
    else clearCart();
  };
  const removePurchasedItems = useCallback(() => {
    for (const item of items) {
      const itemId = item.classId || item.courseId;
      if (cartItems.some((cartItem) => String(cartItem._id) === String(itemId))) {
        removeFromCart(itemId);
      }
    }
  }, [items, cartItems, removeFromCart]);
  const qrUrl =
    qrpayment?.url || (typeof qrpayment === "string" ? qrpayment : null);

  useEffect(() => {
    if (!socket) return;
    const handleSuccess = (data) => {
      if (!qrUrl || !data?.paymentCode || !qrUrl.includes(`SEVQR_${data.paymentCode}`)) {
        return;
      }
      toast.success(data?.message || "Thanh toán thành công!");
      if (retryOrderId) removePurchasedItems();
      else clearCart();
      navigate("/student");
    };
    socket.on("payment_success", handleSuccess);

    return () => {
      socket.off("payment_success", handleSuccess);
    };
  }, [socket, navigate, clearCart, qrUrl, retryOrderId, removePurchasedItems]);

  const handlePayment = async () => {
    if ((retryOrderId || selectedVoucherCount > 0) && (!voucherPreview || previewError)) {
      toast.info("Chưa kiểm tra xong giá và mã giảm giá. Hãy thử lại sau một chút.");
      return;
    }
    const result = await payment(items, selectedVouchers);
    if (result) {
      if (result.isFree) {
        toast.success(result.message || "Kích hoạt khóa học thành công!");
        setSelectedVouchers({});
        if (retryOrderId) removePurchasedItems();
        else clearCart();
        navigate("/student");
      }
    }
  };

  return (
    <div className="w-full min-h-screen py-6 md:py-8 px-4 sm:px-6">
      {retryOrderId && (
        <div className="mb-5 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4 text-sm text-orange-900">
          <p className="font-bold">Thanh toán lại đơn hàng</p>
          <p>Giá và voucher được kiểm tra lại trước khi tạo đơn mới. Giỏ hàng hiện tại của bạn vẫn được giữ nguyên.</p>
          <button type="button" onClick={() => navigate("/cart")} className="mt-2 font-bold underline">Quay về giỏ hàng</button>
        </div>
      )}
      <CartView
        cartVouchers={cartVouchers}
        selectedVouchers={selectedVouchers}
        selectedVoucherCount={selectedVoucherCount}
        voucherLoading={voucherLoading}
        voucherError={voucherError}
        voucherPreview={voucherPreview}
        previewError={previewError}
        retryVouchers={() => getVoucherforCourse(idCourses ? idCourses.split(",") : [])}
        handleSelectVoucher={handleSelectVoucher}
        handleRemoveVoucher={handleRemoveVoucher}
        cartItems={items}
        totalPrice={retryOrderId ? voucherPreview?.finalPrice ?? currentTotal : currentTotal}
        removeFromCart={handleRemoveItem}
        clearCart={handleClearCart}
        paymentLoading={paymentLoading || retryLoading || Boolean(retryOrderId && !voucherPreview)}
        qrUrl={qrUrl}
        qrExpiresAt={qrpayment?.qrExpiresAt}
        paymentExpiresAt={qrpayment?.paymentExpiresAt}
        handlePayment={handlePayment}
      />
    </div>
  );
};

export default CartPage;
