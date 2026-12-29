import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchVendorServices } from "../../redux/slice/vendor/viewServiceSlice";
import { deleteService } from "../../redux/slice/vendor/deleteVendorServiceSlice";
import {
  ArrowLeft,
  Plus,
  Eye,
  Edit,
  Trash2,
  CircleChevronLeft,
  CircleChevronRight,
  Loader2,
  AlertTriangle,
  Search,
} from "lucide-react";

const LoaderSpinner = () => (
  <div className="flex justify-center items-center py-10">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#E8431A]"></div>
  </div>
);

const VendorItem = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  // Redux states
  const { services = [], loading, error: fetchError } = useSelector(
    (state) => state.vendorServices || {},
  );
  const { loading: deleteLoading } = useSelector(
    (state) => state.deleteService || {},
  );

  // Local States for Search, Filter & Modal
  const [search, setSearch] = useState("");
  const [entriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(null);

  useEffect(() => {
    if (id) {
      dispatch(fetchVendorServices(id));
    }
  }, [dispatch, id]);

  // Open Modal
  const openDeleteModal = (serviceId) => {
    setSelectedServiceId(serviceId);
    setShowModal(true);
  };

  // Confirm Delete Logic
  const handleConfirmDelete = () => {
    if (selectedServiceId) {
      dispatch(deleteService(selectedServiceId)).then((res) => {
        if (!res.error) {
          dispatch(fetchVendorServices(id));
          setShowModal(false);
          setSelectedServiceId(null);
        }
      });
    }
  };

  const safeServices = useMemo(() => (Array.isArray(services) ? services : []), [services]);
  const filteredServices = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return safeServices;
    return safeServices.filter(
      (item) =>
        (item.name || item.serviceName || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        String(item.price ?? item.priceRange ?? "").toLowerCase().includes(q)
    );
  }, [safeServices, search]);

  const totalEntries = filteredServices.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / entriesPerPage));
  const startIdx = (currentPage - 1) * entriesPerPage;
  const endIdx = Math.min(startIdx + entriesPerPage, totalEntries);
  const visibleItems = filteredServices.slice(startIdx, endIdx);

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  return (
    <div className="bg-white min-h-screen font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
      `}</style>

      <div className="w-full px-6 py-6">
        <div className="flex items-center gap-3 mb-1">
          <button
            onClick={() => navigate(`/vendor/${id}`)}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">
            Service Provider Services
          </h1>
        </div>

        <hr className="border-t border-slate-200 mt-4 mb-5" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#E8431A]" />
            <input
              type="text"
              aria-label="Search provider services"
              placeholder="Search service name or price..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 h-10 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none focus:border-[#E8431A]"
            />
          </div>
          <button
            onClick={() => navigate(`/vendor/${id}/items/add`)}
            className="flex cursor-pointer active:scale-95 items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#E8431A] hover:bg-[#D03B15] transition-colors shadow-sm"
          >
            <Plus size={15} strokeWidth={2.5} /> Add Service
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-4">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b border-slate-200">
                <th className="text-left text-sm font-bold text-slate-700 px-6 py-4 w-20">
                  Sr.No.
                </th>
                <th className="text-left text-sm font-bold text-slate-700 px-6 py-4">
                  Image
                </th>
                <th className="text-center text-sm font-bold text-slate-700 px-6 py-4">
                  Name
                </th>
                <th className="text-center text-sm font-bold text-slate-700 px-6 py-4">
                  Price
                </th>
                <th className="text-center text-sm font-bold text-slate-700 px-6 py-4">
                  Status
                </th>
                <th className="text-center text-sm font-bold text-slate-700 px-6 py-4">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <LoaderSpinner />
                    <p className=" text-slate-500 text-sm">
                      Loading Services...
                    </p>
                  </td>
                </tr>
              ) : fetchError ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-3 text-red-600">
                      <p role="alert" className="text-sm font-medium">{fetchError}</p>
                      <button
                        type="button"
                        onClick={() => id && dispatch(fetchVendorServices(id))}
                        className="rounded-lg bg-[#E8431A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        Retry
                      </button>
                    </div>
                  </td>
                </tr>
              ) : visibleItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-14 text-slate-400 text-sm font-medium"
                  >
                    {search ? `No services match "${search}".` : "No services found."}
                  </td>
                </tr>
              ) : (
                visibleItems.map((item, idx) => (
                  <tr
                    key={item._id}
                    className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-semibold text-slate-600">
                      {startIdx + idx + 1}
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name || item.serviceName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400 uppercase">No Img</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-semibold text-slate-800">
                        {item.name || item.serviceName || "Service Item"}
                      </span>
                      {item.description && (
                        <p className="text-xs text-slate-400 truncate max-w-xs mx-auto">
                          {item.description}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {item.priceRange || (item.price !== undefined ? `₹${item.price}` : "N/A")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.status ? (
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                            String(item.status).toLowerCase() === "active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          {item.status}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          title="View Service"
                          aria-label="View service"
                          onClick={() =>
                            navigate(`/vendor/${id}/items/view/${item._id}`)
                          }
                          className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#007AFF]"
                        >
                          <Eye size={20} />
                        </button>
                        <button
                          type="button"
                          title="Edit Service"
                          aria-label="Edit service"
                          onClick={() =>
                            navigate(`/vendor/${id}/items/edit/${item._id}`)
                          }
                          className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#00CFFF]"
                        >
                          <Edit size={20} />
                        </button>

                        <button
                          type="button"
                          title="Delete Service"
                          aria-label="Delete service"
                          onClick={() => openDeleteModal(item._id)}
                          className="p-1.5 cursor-pointer rounded-full hover:bg-gray-100 text-[#FF3B30]"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {!loading && totalEntries > 0 && (
          <div className="flex items-center justify-between mt-6">
            <span className="text-sm font-medium text-[#E8431A]">
              Showing {startIdx + 1} to {endIdx} of {totalEntries} Entries
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => p - 1)}
                disabled={!canPrev}
                className="disabled:opacity-30"
              >
                <CircleChevronLeft size={30} className="text-gray-700" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-full text-sm font-bold ${currentPage === page ? "bg-[#E8431A] text-white" : "text-gray-600 border border-gray-300"}`}
                  >
                    {page}
                  </button>
                ),
              )}
              <button
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={!canNext}
                className="disabled:opacity-30"
              >
                <CircleChevronRight size={30} className="text-gray-700" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* --- Delete Confirmation Modal --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50 backdrop-blur-sm transition-all">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="text-rose-600" size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Are you sure?
              </h3>
              <p className="text-slate-500 text-sm mb-6">
                Do you really want to delete this service? This process cannot
                be undone.
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => !deleteLoading && setShowModal(false)}
                  disabled={deleteLoading}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={deleteLoading}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  {deleteLoading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    "Delete"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorItem;
