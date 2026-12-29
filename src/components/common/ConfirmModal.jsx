const ConfirmModal = ({
  isOpen,
  title = "Confirm",
  message = "Are you sure?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  children,
  loading = false,
  confirmLoadingText = "Deleting...",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fadeIn p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 text-center animate-scaleIn border border-[#E2E8F0] max-h-[90vh] flex flex-col overflow-hidden">

        <h2 className="text-xl font-bold text-[#353535] mb-3 flex-shrink-0">
          {title}
        </h2>

        {children ? (
          <div className="mb-6 overflow-y-auto break-words">{children}</div>
        ) : (
          <p className="text-slate-600 text-sm text-center mb-6 break-words overflow-y-auto max-h-60 px-2 leading-relaxed">
            {message}
          </p>
        )}

        <div className="flex justify-center gap-3 flex-shrink-0 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-6 py-2.5 rounded-lg border border-[#D3D3D3] bg-white text-sm font-semibold text-[#353535] hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-6 cursor-pointer py-2.5 rounded-lg bg-[#E8431A] text-sm font-semibold text-white hover:bg-[#D03B15] transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? confirmLoadingText : confirmText}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ConfirmModal;