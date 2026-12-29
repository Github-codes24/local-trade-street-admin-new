import React, { useMemo, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
} from "@tanstack/react-table";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Edit,
  Maximize2,
} from "lucide-react";
import ImagePreviewModal from "../../components/common/ImagePreviewModal";
import { useNavigate } from "react-router-dom";
import { fetchAllBanners } from "../../redux/slice/bannermanagement/getBannerSlice";
import {
  removeBanner,
  resetDeleteState,
} from "../../redux/slice/bannermanagement/deleteBannerSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import VendorPromotionalBannersTab from "./VendorPromotionalBannersTab";
import BannerCreditAuditTab from "./BannerCreditAuditTab";
import { fetchAdminVendorBanners } from "../../redux/slice/vendor/adminVendorBannerSlice";

const BannerManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState("system"); // "system" | "vendor" | "credits"

  const { banners, loading, error, pagination } = useSelector(
    (state) => state.bannerList,
  );
  const { success: deleteSuccess, loading: isDeleting } = useSelector(
    (state) => state.removeBanner,
  );
  const { counts: vendorBannerCounts } = useSelector(
    (state) => state.adminVendorBanners,
  );

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedBannerId, setSelectedBannerId] = useState(null);
  const [globalFilter, setGlobalFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomBanner, setZoomBanner] = useState(null);
  const pageSize = 10;

  useEffect(() => {
    dispatch(fetchAllBanners({ page: currentPage, limit: pageSize }));
    dispatch(fetchAdminVendorBanners({ page: 1, limit: 1 }));
  }, [dispatch, currentPage]);

  useEffect(() => {
    if (deleteSuccess) {
      if (banners.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        dispatch(fetchAllBanners({ page: currentPage, limit: pageSize }));
      }
      dispatch(resetDeleteState());
    }
  }, [deleteSuccess, dispatch, currentPage, banners.length]);

  const openDeleteModal = (id) => {
    setSelectedBannerId(id);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setIsDeleteModalOpen(false);
    setSelectedBannerId(null);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedBannerId || isDeleting) return;
    const result = await dispatch(removeBanner(selectedBannerId));
    if (removeBanner.fulfilled.match(result)) {
      setIsDeleteModalOpen(false);
      setSelectedBannerId(null);
    }
  };

  // Smart pagination with ellipsis
  const getPageNumbers = () => {
    const total = pagination?.totalPages || 1;
    const current = currentPage;
    const pages = [];

    if (total <= 6) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else if (current <= 3) {
      pages.push(1, 2, 3, 4, "...", total);
    } else if (current >= total - 2) {
      pages.push(1, "...", total - 3, total - 2, total - 1, total);
    } else {
      pages.push(1, "...", current - 1, current, current + 1, "...", total);
    }

    return pages;
  };

  const columns = useMemo(
    () => [
      {
        header: "Sr.No.",
        accessorKey: "srNo",
        cell: (info) => (
          <div className="text-gray-700 font-semibold text-xs">
            {(currentPage - 1) * pageSize + info.row.index + 1}
          </div>
        ),
      },
      {
        header: "Banner ID",
        accessorKey: "bannerId",
        cell: ({ row }) => {
          const banner = row.original;
          const id =
            banner.bannerId ||
            (banner._id ? `BAN-${banner._id.slice(-4).toUpperCase()}` : "—");
          return (
            <div className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md inline-block border border-slate-200 shadow-2xs">
              {id}
            </div>
          );
        },
      },
      {
        header: "Banner Image",
        accessorKey: "bannerImage",
        cell: ({ getValue, row }) => {
          const imgUrl = getValue();
          const bTitle =
            row.original.title ||
            row.original.bannerTitle ||
            row.original.bannerId ||
            "Banner Preview";
          return (
            <div
              onClick={() => imgUrl && setZoomBanner({ url: imgUrl, title: bTitle })}
              className="relative group flex items-center justify-center h-16 w-28 mx-auto overflow-hidden rounded-lg border border-gray-200 bg-gray-50 shadow-2xs cursor-pointer"
              title="Click to Fullscreen & Zoom"
            >
              <img
                src={imgUrl}
                alt="Banner"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {imgUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomBanner({ url: imgUrl, title: bTitle });
                  }}
                  title="Fullscreen & Zoom"
                  className="absolute bottom-1 right-1 w-6 h-6 rounded bg-black/70 hover:bg-black text-white flex items-center justify-center transition-all cursor-pointer shadow"
                >
                  <Maximize2 size={12} />
                </button>
              )}
            </div>
          );
        },
      },
      {
        header: "Title & Details",
        accessorKey: "title",
        cell: ({ row }) => {
          const banner = row.original;
          const displayTitle =
            banner.title ||
            banner.bannerTitle ||
            banner.name ||
            (banner.page?.toLowerCase() === "home" ? "Home Banner" : "");
          const btnCount = Array.isArray(banner.buttons)
            ? banner.buttons.length
            : 0;
          return (
            <div className="flex flex-col items-center gap-1 max-w-[180px] mx-auto text-center">
              <div
                className="text-gray-900 font-semibold truncate w-full"
                title={displayTitle}
              >
                {displayTitle || (
                  <span className="text-gray-400 italic text-xs">—</span>
                )}
              </div>
              {banner.subtitle && (
                <div
                  className="text-[11px] text-gray-500 truncate w-full"
                  title={banner.subtitle}
                >
                  {banner.subtitle}
                </div>
              )}
              {btnCount > 0 && (
                <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  {btnCount} {btnCount === 1 ? "Button" : "Buttons"}
                </span>
              )}
            </div>
          );
        },
      },
      {
        header: "Display Location",
        accessorKey: "page",
        cell: ({ getValue }) => {
          const page = (getValue() || "").toLowerCase();
          let badgeStyle = "bg-blue-50 text-blue-700 border-blue-200";
          if (page === "category") {
            badgeStyle = "bg-purple-50 text-purple-700 border-purple-200";
          } else if (page === "subcategory") {
            badgeStyle = "bg-emerald-50 text-emerald-700 border-emerald-200";
          }
          return (
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border capitalize shadow-2xs ${badgeStyle}`}
            >
              {page || "—"}
            </span>
          );
        },
      },
      {
        header: "Category / Subcategory",
        id: "categoryDetails",
        cell: ({ row }) => {
          const b = row.original;
          const page = (b.page || "").toLowerCase();
          if (page === "home") {
            return (
              <span className="text-gray-400 italic text-xs">
                All Categories (Home)
              </span>
            );
          }
          const catName =
            b.categoryName ||
            (typeof b.categoryId === "object" ? b.categoryId?.name : "") ||
            "—";
          const subName =
            b.subCategoryName ||
            (typeof b.subcategoryId === "object"
              ? b.subcategoryId?.name || b.subcategoryId?.subCategoryName
              : "") ||
            "";
          return (
            <div className="text-xs font-medium text-gray-800 flex flex-col items-center gap-1 max-w-[200px] mx-auto">
              <span className="font-semibold text-slate-800 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 truncate max-w-full">
                {catName}
              </span>
              {subName && (
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 truncate max-w-full">
                  ↳ {subName}
                </span>
              )}
            </div>
          );
        },
      },
      {
        header: "Location",
        accessorKey: "city",
        cell: ({ row }) => {
          const b = row.original;
          const isPanIndia =
            Boolean(b.isAllIndia) ||
            b.targetLevel === "all-india" ||
            b.targetScope === "all-india" ||
            b.state === "All India";
          const isState =
            b.targetLevel === "state" ||
            b.targetScope === "state" ||
            b.city === "All Cities";
          const isVillage =
            b.targetLevel === "village" ||
            b.targetScope === "village" ||
            Boolean(b.village);
          const isSub =
            b.targetLevel === "subdistrict" ||
            b.targetScope === "subdistrict" ||
            Boolean(b.subdistrict || b.taluka);

          return (
            <div className="text-xs font-medium text-gray-700 text-center max-w-[200px] mx-auto">
              {isPanIndia ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                  🌐 Pan India
                </span>
              ) : isState ? (
                <div>
                  <span className="font-semibold text-gray-900 block truncate">
                    🏛️ {b.state}
                  </span>
                  <span className="text-emerald-700 font-medium text-[10px] block">
                    (State-Wide)
                  </span>
                </div>
              ) : isVillage ? (
                <div>
                  <span className="font-bold text-emerald-900 block truncate">
                    🏡 {b.village || b.city}
                  </span>
                  <span className="text-gray-500 text-[10px] block truncate">
                    {[b.subdistrict || b.taluka, b.district || b.city, b.state]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
              ) : isSub ? (
                <div>
                  <span className="font-bold text-gray-900 block truncate">
                    🌾 {b.subdistrict || b.taluka || b.city}
                  </span>
                  <span className="text-gray-500 text-[10px] block truncate">
                    {[b.district || b.city, b.state].filter(Boolean).join(", ")}
                  </span>
                </div>
              ) : (
                <div>
                  <span className="font-semibold text-gray-900 block truncate">
                    🏙️ {b.district || b.city || "—"}
                  </span>
                  {b.state && (
                    <span className="text-gray-500 text-[11px] block truncate">
                      {b.state}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        },
      },
      {
        header: "Created Date",
        accessorKey: "createdAt",
        cell: ({ getValue }) => {
          const val = getValue();
          if (!val) return <span className="text-gray-400 text-xs">—</span>;
          try {
            const d = new Date(val);
            return (
              <div className="text-xs text-gray-600 whitespace-nowrap text-center">
                <div className="font-medium text-gray-800">
                  {d.toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
                <div className="text-[10px] text-gray-400">
                  {d.toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            );
          } catch {
            return <span className="text-gray-400 text-xs">—</span>;
          }
        },
      },
      {
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5 justify-center">
            <button
              className="p-1.5 cursor-pointer rounded-lg hover:bg-blue-50 text-[#007AFF] transition-colors"
              title="View Banner Details"
              onClick={() =>
                navigate(`/banner/banner-details/${row.original._id}`)
              }
            >
              <Eye size={18} />
            </button>
            <button
              className="p-1.5 cursor-pointer rounded-lg hover:bg-cyan-50 text-[#00CFFF] transition-colors"
              title="Edit Banner"
              onClick={() =>
                navigate(`/banner/banner-edit/${row.original._id}`)
              }
            >
              <Edit size={18} />
            </button>
            <button
              className="p-1.5 cursor-pointer rounded-lg hover:bg-red-50 text-[#FF3B30] transition-colors"
              title="Delete Banner"
              onClick={() => openDeleteModal(row.original._id)}
              disabled={isDeleting}
            >
              <Trash2 size={18} className={isDeleting ? "opacity-50" : ""} />
            </button>
          </div>
        ),
      },
    ],
    [navigate, isDeleting, currentPage],
  );

  const table = useReactTable({
    data: banners || [],
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="p-6 bg-white min-h-screen rounded-lg font-sans relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banner Management</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage system display banners and review vendor promotional banner campaigns.
          </p>
        </div>
      </div>

      {/* ── Top Tabs Navigation ── */}
      <div className="flex flex-wrap items-center gap-2.5 mb-6 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveTab("system")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "system"
              ? "bg-[#E8431A] text-white shadow-sm"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          <span>System Banners</span>
        </button>

        <button
          onClick={() => setActiveTab("vendor")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "vendor"
              ? "bg-[#E8431A] text-white shadow-sm"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          <span>Vendor Promotional Banners</span>
          {(vendorBannerCounts?.pending || 0) > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-black bg-amber-500 text-white animate-pulse">
              {vendorBannerCounts.pending} Pending
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("credits")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "credits"
              ? "bg-[#E8431A] text-white shadow-sm"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          <span>Credit Usage & Audit Log</span>
        </button>
      </div>

      {/* ── Tab 2: Vendor Promotional Banners ── */}
      {activeTab === "vendor" && <VendorPromotionalBannersTab />}

      {/* ── Tab 3: Credit Usage & Audit Log ── */}
      {activeTab === "credits" && <BannerCreditAuditTab />}

      {/* ── Tab 1: System Banners (Original) ── */}
      {activeTab === "system" && (
        <>
          <div className="flex justify-between rounded-l items-center mb-6 gap-4">
        <div className="relative w-72 bg-gray-100 rounded-lg">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500"
            size={18}
          />
          <input
            type="text"
            aria-label="Search system banners"
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search by title or location..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-green-300"
          />
        </div>

        <button
          className="flex items-center cursor-pointer gap-2 bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-all shadow-sm"
          onClick={() => navigate("/banner/add-banner")}
        >
          <Plus size={20} />
          <span>Add Banner</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-gray-100 rounded-2xl shadow-sm min-h-[400px] bg-white">
        <table className="w-full text-center border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="bg-gray-100 border-b border-gray-100"
              >
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="p-4 text-center text-sm font-semibold text-gray-900"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={columns.length} className="py-16">
                  <LoaderSpinner />
                </td>
              </tr>
            )}
            {!loading &&
              table.getRowModel().rows.length > 0 &&
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-6 py-4 text-sm align-middle text-gray-600"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            {!loading && error && (banners || []).length === 0 && (
              <tr>
                <td colSpan={columns.length} className="py-20 text-center">
                  <p className="text-sm font-semibold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(fetchAllBanners({ page: currentPage, limit: pageSize }))
                    }
                    className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            )}
            {!loading && !(error && (banners || []).length === 0) && table.getRowModel().rows.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-24 text-gray-400 font-medium italic"
                >
                  No banners found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ Pagination */}
      {banners?.length > 0 && (
        <div className="mt-8 flex justify-between items-center px-2">
          <p className="text-sm text-green-600 font-semibold">
            Showing {(pagination.currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(pagination.currentPage * pageSize, pagination.total)} of{" "}
            {pagination.total} Entries
          </p>

          <div className="flex items-center gap-2">
            {/* Prev */}
            <button
              type="button"
              aria-label="Previous page"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full disabled:opacity-30 hover:bg-gray-50 transition-all shadow-sm"
            >
              <ChevronLeft size={20} />
            </button>

            {/* ✅ Smart page numbers with dots */}
            {getPageNumbers().map((page, idx) =>
              page === "..." ? (
                <span
                  key={`dots-${idx}`}
                  className="w-10 h-10 flex items-center justify-center text-gray-400 text-sm"
                >
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className="w-10 h-10 rounded-full text-sm font-bold transition-all shadow-sm border"
                  style={
                    currentPage === page
                      ? {
                          backgroundColor: "#E8431A",
                          color: "#fff",
                          borderColor: "#E8431A",
                          transform: "scale(1.1)",
                        }
                      : {
                          color: "#4B5563",
                          borderColor: "#D1D5DB",
                          backgroundColor: "#fff",
                        }
                  }
                >
                  {page}
                </button>
              ),
            )}

            {/* Next */}
            <button
              type="button"
              aria-label="Next page"
              onClick={() =>
                setCurrentPage((prev) =>
                  Math.min(prev + 1, pagination.totalPages),
                )
              }
              disabled={currentPage === pagination.totalPages}
              className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-full disabled:opacity-30 hover:bg-gray-50 transition-all shadow-sm"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
        </>
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="text-center">
              <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={30} className="text-[#FF3B30]" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Remove Banner
              </h2>
              <p className="text-gray-500 mb-8 px-4">
                Are you sure you want to remove this banner? This action is
                permanent.
              </p>
              <div className="flex gap-4 px-2">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                  className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                  className="flex-1 py-3 text-white bg-red-600 hover:bg-red-700 rounded-xl font-bold shadow-lg transition-transform active:scale-95 disabled:opacity-70 cursor-pointer"
                >
                  {isDeleting ? "Deleting..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <ImagePreviewModal
        isOpen={Boolean(zoomBanner?.url)}
        onClose={() => setZoomBanner(null)}
        imageUrl={zoomBanner?.url}
        title={zoomBanner?.title || "Banner Preview"}
        subtitle="Use Zoom In / Zoom Out or scroll to inspect banner"
      />
    </div>
  );
};

export default BannerManagement;
