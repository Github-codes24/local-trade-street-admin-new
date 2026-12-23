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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm animate-fadeIn p-4">
      <div className="bg-white w-full max-w-md rounded-xl shadow-xl p-6 text-center animate-scaleIn border-2 border-green-600/50 max-h-[90vh] flex flex-col overflow-hidden">

        <h2 className="text-xl font-bold text-[#16A34A] mb-3 flex-shrink-0">
          {title}
        </h2>

        {children ? (
          <div className="mb-6 overflow-y-auto break-words">{children}</div>
        ) : (
          <p className="text-gray-600 text-center mb-6 break-words overflow-y-auto max-h-60 px-2 leading-relaxed">
            {message}
          </p>
        )}

        <div className="flex justify-center gap-4 flex-shrink-0 pt-2">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-6 py-2 rounded-full border border-[#16A34A] text-[#16A34A] hover:bg-green-50 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {cancelText}
          </button>

          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-6 cursor-pointer py-2 rounded-full bg-[#16A34A] text-white hover:bg-[#15803D] transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? confirmLoadingText : confirmText}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ConfirmModal;