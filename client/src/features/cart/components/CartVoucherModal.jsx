import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Search, Ticket, X } from "lucide-react";

const CartVoucherModal = ({ item, vouchers = [], selectedVoucher, loading, error, onRetry, onClose, onSelect }) => {
  const dialogRef = useRef(null);
  const [search, setSearch] = useState("");
  const [selectedCode, setSelectedCode] = useState(selectedVoucher?.code || "");

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const visibleVouchers = vouchers.filter((voucher) => voucher.code.toLowerCase().includes(search.trim().toLowerCase()));
  const choice = vouchers.find((voucher) => voucher.code === selectedCode);

  return (
    <dialog ref={dialogRef} aria-labelledby="cart-voucher-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-3xl border border-orange-100 bg-[#fffaf6] p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm">
      <div className="flex max-h-[90dvh] flex-col" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 border-b border-orange-100 p-6">
          <div>
            <h2 id="cart-voucher-title" className="text-xl font-extrabold">Chọn mã giảm giá</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{item.title}</p>
          </div>
          <button type="button" autoFocus onClick={onClose} aria-label="Đóng chọn mã giảm giá" className="rounded-full p-2 text-slate-400 transition hover:bg-orange-100 hover:text-orange-700"><X size={20} /></button>
        </div>
        <div className="space-y-4 overflow-y-auto p-6">
          <label style={{ display: "flex", width: "100%" }} className="flex items-center gap-3 rounded-2xl border border-orange-200 bg-white px-4 py-3 focus-within:border-orange-400">
            <Search size={18} className="shrink-0 text-orange-500" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Tìm mã giảm giá" placeholder="Tìm mã giảm giá trong danh sách" className="min-w-0 flex-1 border-0 bg-transparent text-sm text-slate-800 placeholder:text-slate-400" />
          </label>
          <p className="text-xs leading-5 text-slate-500">Chọn tối đa 1 mã cho khóa học này.</p>
          {loading ? (
            <div role="status" className="flex items-center justify-center gap-2 py-10 text-slate-500"><Loader2 size={18} className="animate-spin" /> Đang tải mã giảm giá...</div>
          ) : error ? (
            <div role="alert" className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-700"><p>{error}</p><button type="button" onClick={onRetry} className="mt-3 font-bold underline">Thử lại</button></div>
          ) : !visibleVouchers.length ? (
            <div className="rounded-2xl border border-dashed border-orange-200 px-5 py-10 text-center">
              <Ticket size={32} className="mx-auto mb-3 text-orange-300" />
              <p className="font-semibold">{search ? "Không tìm thấy mã này" : "Chưa có mã giảm giá phù hợp"}</p>
              <p className="mt-2 text-sm text-slate-500">{search ? "Hãy thử mã khác trong danh sách." : "Bạn vẫn có thể mua khóa học theo giá hiện tại."}</p>
            </div>
          ) : (
            <div role="radiogroup" aria-label="Mã giảm giá cho khóa học" className="space-y-3">
              {visibleVouchers.map((voucher) => {
                const checked = selectedCode === voucher.code;
                return (
                  <label key={voucher._id || voucher.code} style={{ display: "flex", width: "100%" }} className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${checked ? "border-orange-400 bg-orange-50" : "border-slate-200 bg-white hover:border-orange-300"}`}>
                    <input type="radio" name="course-voucher" value={voucher.code} checked={checked} onChange={() => setSelectedCode(voucher.code)} className="mt-1 size-4 shrink-0 accent-orange-600" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2"><span className="break-all font-extrabold text-orange-700">{voucher.code}</span>{checked && <Check size={18} className="shrink-0 text-orange-600" />}</div>
                      <p className="mt-1 font-semibold">{voucher.discountType === "percentage" ? `Giảm ${voucher.discountValue}%` : `Giảm ${Number(voucher.discountValue).toLocaleString("vi-VN")}đ`}</p>
                      {voucher.description && <p className="mt-2 break-words text-xs leading-5 text-slate-500">{voucher.description}</p>}
                      {voucher.expiryDate && <p className="mt-2 text-xs text-slate-500">Hạn sử dụng: {new Date(voucher.expiryDate).toLocaleDateString("vi-VN")}</p>}
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>
        <div className="border-t border-orange-100 bg-white p-6">
          <button type="button" style={{ borderRadius: "9999px" }} disabled={!choice || loading || Boolean(error)} onClick={() => { onSelect(item._id, choice); onClose(); }} className="w-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3.5 font-extrabold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40">Chọn mã</button>
          <p className="mt-3 text-center text-xs leading-5 text-slate-500">Sau khi chọn mã, tổng tiền xem trước sẽ được cập nhật.</p>
        </div>
      </div>
    </dialog>
  );
};

export default CartVoucherModal;
