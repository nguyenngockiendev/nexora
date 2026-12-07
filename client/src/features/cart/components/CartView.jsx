import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronRight, Clock, Loader2, QrCode, Radio, ShoppingBag, Ticket, Trash2, Video } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CartVoucherModal from "./CartVoucherModal";

const PaymentQr = ({ qrUrl, qrExpiresAt, paymentExpiresAt, onHistory }) => {
  const [time, setTime] = useState(0);
  const [retryTime, setRetryTime] = useState(0);
  useEffect(() => {
    const updateTime = () => {
      setTime(Math.max(0, Math.ceil((new Date(qrExpiresAt).getTime() - Date.now()) / 1000) || 0));
      setRetryTime(Math.max(0, Math.ceil((new Date(paymentExpiresAt).getTime() - Date.now()) / 1000) || 0));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [qrExpiresAt, paymentExpiresAt]);
  const minutes = String(Math.floor(time / 60)).padStart(2, "0");
  const seconds = String(time % 60).padStart(2, "0");
  return (
    <div className="space-y-3 border-t border-orange-100 pt-5">
      <div className="flex items-center justify-between rounded-xl bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-700">
        <span className="flex items-center gap-2"><Clock size={14} /> {time > 0 ? "Thời gian quét mã" : "Đang chờ xác nhận thanh toán"}</span>
        {time > 0 ? <span className="font-mono">{minutes}:{seconds}</span> : retryTime > 0 ? <span>Đang chờ xác nhận ({retryTime}s)</span> : <button type="button" onClick={onHistory} className="font-bold underline">Xem lịch sử đơn hàng</button>}
      </div>
      {time > 0 && <img src={qrUrl} alt="Mã VietQR thanh toán" className="mx-auto w-full max-w-xs rounded-2xl border border-orange-100" />}
    </div>
  );
};

const CartView = ({
  cartItems = [], removeFromCart = () => {}, clearCart = () => {}, totalPrice = 0,
  paymentLoading = false, qrUrl = null, qrExpiresAt = null, paymentExpiresAt = null, handlePayment = () => {}, cartVouchers = {},
  selectedVouchers = {}, selectedVoucherCount = 0, voucherLoading = false,
  voucherError = null, retryVouchers = () => {}, handleSelectVoucher = () => {}, handleRemoveVoucher = () => {},
  voucherPreview = null, previewError = null,
}) => {
  const navigate = useNavigate();
  const [activeItemId, setActiveItemId] = useState(null);
  const activeItem = cartItems.find((item) => item._id === activeItemId);
  const hasSelectedVoucher = selectedVoucherCount > 0;

  return (
    <div className="w-full space-y-8 pb-16">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">Giỏ Hàng &amp; Thanh Toán</h1>
        <p className="mt-2 text-sm font-medium text-slate-500">Chọn ưu đãi riêng cho từng khóa học của bạn</p>
      </header>
      {cartItems.length ? (
        <div className="grid items-start gap-7 lg:grid-cols-12">
          <section aria-label="Danh sách khóa học trong giỏ" className="rounded-[2.2rem] border border-white bg-white/80 p-4 shadow-[0_10px_35px_rgba(194,110,30,0.05)] backdrop-blur-xl sm:p-7 lg:col-span-7 xl:col-span-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-orange-100/70 pb-5">
              <div className="flex flex-wrap items-center gap-3"><h2 className="text-lg font-extrabold text-slate-800">Danh sách khóa học</h2><span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-600">{cartItems.length} khóa học</span></div>
              <button type="button" onClick={clearCart} disabled={paymentLoading} className="text-sm font-semibold text-slate-400 transition hover:text-red-500 disabled:opacity-40">Xóa tất cả</button>
            </div>
            <div className="space-y-4">
              {cartItems.map((item, index) => {
                const voucher = selectedVouchers[item._id];
                const previewItem = voucherPreview?.items?.[index];
                const available = cartVouchers[item._id] || [];
                const instructorName = typeof item.instructor === "object" ? item.instructor?.name : item.instructor;
                return (
                  <article key={item._id} className="rounded-2xl border border-orange-100 bg-white/90 p-4 shadow-sm transition hover:border-orange-200 sm:p-5">
                    <div className="flex items-start gap-4">
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-orange-100 to-amber-50 sm:h-28 sm:w-32">
                        {item.thumbnail ? <img src={item.thumbnail} alt={item.title || "Khóa học"} className="h-full w-full object-cover" /> : <Video size={30} className="m-auto h-full text-orange-400" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="break-words text-base font-extrabold leading-snug text-slate-900 sm:text-xl">{item.title || "Khóa học"}</h3>
                          <button type="button" onClick={() => removeFromCart(item._id)} disabled={paymentLoading} aria-label={`Xóa ${item.title || "khóa học"} khỏi giỏ hàng`} className="shrink-0 rounded-lg p-1 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500 disabled:opacity-40"><Trash2 size={18} /></button>
                        </div>
                        <p className="mt-2 text-xs font-medium text-slate-500 sm:text-sm">Giảng viên: {instructorName || "Giảng viên chuyên môn"}</p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-600">{item.type === "live" ? <Radio size={13} /> : <Video size={13} />}{item.type === "live" ? "Lớp trực tuyến" : "Video tự học"}</span>
                          <span className="text-lg font-extrabold text-slate-900">{Number(previewItem?.originalPrice ?? item.price ?? 0).toLocaleString("vi-VN")}đ</span>
                        </div>
                      </div>
                    </div>
                    {voucher ? (
                      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50 px-4 py-3">
                        <Ticket size={19} className="shrink-0 text-orange-600" />
                        <span className="max-w-full break-all rounded-lg bg-orange-100 px-2.5 py-1 text-xs font-extrabold text-orange-700">{voucher.code}</span>
                        <span className="text-xs font-semibold text-orange-800">{voucher.discountType === "percentage" ? `Ưu đãi ${voucher.discountValue}%` : `Ưu đãi ${Number(voucher.discountValue).toLocaleString("vi-VN")}đ`}</span>
                        <div className="ml-auto flex shrink-0 items-center gap-3 text-xs font-bold">
                          <button type="button" onClick={() => setActiveItemId(item._id)} disabled={paymentLoading} className="text-orange-600 hover:text-orange-800">Đổi mã</button>
                          <span aria-hidden="true" className="text-orange-200">|</span>
                          <button type="button" onClick={() => handleRemoveVoucher(item._id)} disabled={paymentLoading} aria-label={`Bỏ mã cho ${item.title}`} className="text-slate-500 hover:text-rose-600">Bỏ</button>
                        </div>
                      </div>
                    ) : (
                      <button type="button" style={{ display: "flex", borderRadius: "12px" }} onClick={() => setActiveItemId(item._id)} disabled={paymentLoading} className="mt-4 flex w-full items-center gap-3 rounded-xl border border-orange-200 bg-orange-50/40 px-4 py-3 text-left transition hover:border-orange-400 hover:bg-orange-50 disabled:opacity-40">
                        <Ticket size={19} className="shrink-0 text-orange-600" />
                        <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1"><span className="text-sm font-bold text-orange-600">Chọn mã giảm giá</span><span className="text-xs text-slate-500">{voucherLoading ? "Đang tải mã..." : voucherError ? "Chưa tải được mã" : available.length ? `Có ${available.length} mã phù hợp` : "Chưa có mã phù hợp"}</span></span>
                        {voucherLoading ? <Loader2 size={17} className="shrink-0 animate-spin text-orange-500" /> : <ChevronRight size={19} className="shrink-0 text-orange-500" />}
                      </button>
                    )}
                    {voucher && previewItem && <p className="mt-3 text-right text-sm font-semibold text-orange-700">Giảm {Number(previewItem.discountAmount).toLocaleString("vi-VN")}đ · Còn {Number(previewItem.finalPrice).toLocaleString("vi-VN")}đ</p>}
                  </article>
                );
              })}
            </div>
          </section>
          <aside className="space-y-6 rounded-[2.2rem] border border-white bg-white/85 p-6 shadow-[0_10px_35px_rgba(194,110,30,0.06)] backdrop-blur-xl sm:p-7 lg:sticky lg:top-6 lg:col-span-5 xl:col-span-4">
            <h2 className="border-b border-orange-100/70 pb-5 text-2xl font-extrabold text-slate-900">Tóm Tắt Đơn Hàng</h2>
            <div className="space-y-4 text-sm font-semibold">
              <div className="flex items-center justify-between gap-3 text-slate-500"><span>Tạm tính ({cartItems.length} khóa)</span><span className="text-slate-900">{Number(voucherPreview?.originalPrice ?? totalPrice).toLocaleString("vi-VN")}đ</span></div>
              <div className="flex items-center justify-between gap-3 text-slate-500"><span>Mã đã chọn</span><span className="text-orange-600">{selectedVoucherCount} mã</span></div>
              {hasSelectedVoucher && <div className="flex items-center justify-between gap-3 text-slate-500"><span>Giảm giá</span><span>{voucherPreview ? `-${Number(voucherPreview.discountAmount).toLocaleString("vi-VN")}đ` : "Đang tính"}</span></div>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-orange-100/70 pt-5"><span className="text-base font-extrabold text-slate-900">Tổng sau giảm giá</span><span className="text-3xl font-black text-orange-600">{voucherPreview ? `${Number(voucherPreview.finalPrice).toLocaleString("vi-VN")}đ` : hasSelectedVoucher ? previewError ? "Chưa tính được" : "Đang tính..." : `${Number(totalPrice).toLocaleString("vi-VN")}đ`}</span></div>
            {previewError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs leading-6 text-rose-700">{previewError}</p>}
            {hasSelectedVoucher && <p role="status" className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-xs leading-6 text-orange-800">Giá và mã sẽ được kiểm tra lại khi tạo đơn thanh toán.</p>}
            <div className="space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Phương thức thanh toán</p>
              <div className="flex items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50/50 px-4 py-4 font-bold text-slate-800"><CheckCircle2 size={21} className="text-orange-500" /><QrCode size={26} className="text-violet-600" /> Chuyển khoản QR</div>
            </div>
            <button type="button" style={{ display: "flex", borderRadius: "9999px" }} disabled={paymentLoading || (hasSelectedVoucher && (!voucherPreview || previewError))} onClick={handlePayment} className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-500/15 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45">
              {paymentLoading ? <><Loader2 size={18} className="animate-spin" /> Đang xử lý...</> : <>{Number(totalPrice) === 0 ? "Đăng ký miễn phí" : "Tiến hành thanh toán"}<ArrowRight size={18} /></>}
            </button>
            <p className="text-center text-xs leading-5 text-slate-400">Mỗi khóa học áp dụng tối đa 1 mã giảm giá.</p>
            {qrUrl && <PaymentQr key={qrUrl} qrUrl={qrUrl} qrExpiresAt={qrExpiresAt} paymentExpiresAt={paymentExpiresAt} onHistory={() => navigate("/payment_History")} />}
          </aside>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 rounded-[2.2rem] border border-white bg-white/80 px-6 py-20 text-center shadow-sm">
          <div className="rounded-3xl bg-orange-100 p-6 text-orange-600"><ShoppingBag size={36} /></div>
          <h2 className="text-2xl font-extrabold text-slate-900">Giỏ hàng của bạn đang trống</h2>
          <p className="max-w-md text-sm leading-6 text-slate-500">Khám phá các khóa học và chọn nội dung bạn muốn học trên Nexora.</p>
          <button type="button" onClick={() => navigate("/courses-all")} className="rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold text-white hover:bg-orange-600">Khám phá khóa học</button>
        </div>
      )}
      {activeItem && <CartVoucherModal key={activeItem._id} item={activeItem} vouchers={cartVouchers[activeItem._id] || []} selectedVoucher={selectedVouchers[activeItem._id]} loading={voucherLoading} error={voucherError} onRetry={retryVouchers} onClose={() => setActiveItemId(null)} onSelect={handleSelectVoucher} />}
    </div>
  );
};

export default CartView;
