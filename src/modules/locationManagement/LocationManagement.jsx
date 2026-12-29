import React, { useMemo, useState, useRef, useEffect } from "react";
import {
  Search,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getAllLocations,
  deleteLocation,
} from "../../redux/slice/location/locationSlice";
import ConfirmModal from "../../components/common/ConfirmModal";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const PAGE_SIZE = 10;

const LocationManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { locations, loading, error, totalPages, totalRecords } = useSelector(
    (state) => state.getalllocation,
  );

  const [search, setSearch] = useState("");
  const [openDropdown, setOpenDropdown] = useState(false);
  const [selectedState, setSelectedState] = useState("State");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1); // 1-based for API

  const dropdownRef = useRef(null);

  // Fetch whenever page changes
  useEffect(() => {
    dispatch(getAllLocations({ page: currentPage, limit: PAGE_SIZE }));
  }, [dispatch, currentPage]);

  // Reset to page 1 when search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedState]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!dropdownRef.current?.contains(event.target)) setOpenDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Client-side filter on the current page's data
  const filteredData = useMemo(() => {
    return locations.filter((row) => {
      const matchesSearch =
        row.city?.toLowerCase().includes(search.toLowerCase()) ||
        row.state?.toLowerCase().includes(search.toLowerCase()) ||
        row.pinCode?.includes(search);
      const matchesState =
        selectedState === "State" || row.state === selectedState;
      return matchesSearch && matchesState;
    });
  }, [search, selectedState, locations]);

  const statesList = useMemo(
    () => [...new Set(locations.map((l) => l.state).filter(Boolean))],
    [locations],
  );

  const handleDelete = async () => {
    if (!selectedRow?._id || deleting) return;
    setDeleting(true);
    try {
      const result = await dispatch(deleteLocation(selectedRow._id));
      if (deleteLocation.fulfilled.match(result)) {
        if (locations.length === 1 && currentPage > 1) {
          setCurrentPage((p) => p - 1);
        } else {
          dispatch(getAllLocations({ page: currentPage, limit: PAGE_SIZE }));
        }
      }
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
      setSelectedRow(null);
    }
  };

  // Smart pagination with ellipsis (1-based pages)
  const renderPageButtons = () => {
    const pageBtn = (page) => (
      <button
        key={page}
        onClick={() => setCurrentPage(page)}
        className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
          currentPage === page
            ? "bg-[#1E3A8A] text-white shadow-md"
            : "border border-gray-300 text-gray-600 hover:bg-gray-100"
        }`}
      >
        {page}
      </button>
    );

    const ellipsis = (key) => (
      <span
        key={key}
        className="w-8 h-8 flex items-center justify-center text-gray-400 text-sm select-none"
      >
        …
      </span>
    );

    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => pageBtn(i + 1));
    }

    const items = [];
    items.push(pageBtn(1));

    if (currentPage <= 4) {
      for (let i = 2; i <= 5; i++) items.push(pageBtn(i));
      items.push(ellipsis("end-ellipsis"));
      items.push(pageBtn(totalPages));
    } else if (currentPage >= totalPages - 3) {
      items.push(ellipsis("start-ellipsis"));
      for (let i = totalPages - 4; i < totalPages; i++) items.push(pageBtn(i));
      items.push(pageBtn(totalPages));
    } else {
      items.push(ellipsis("start-ellipsis"));
      items.push(pageBtn(currentPage - 1));
      items.push(pageBtn(currentPage));
      items.push(pageBtn(currentPage + 1));
      items.push(ellipsis("end-ellipsis"));
      items.push(pageBtn(totalPages));
    }

    return items;
  };

  const showingFrom = totalRecords > 0 ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const showingTo = Math.min(currentPage * PAGE_SIZE, totalRecords);

  return (
    <div className="bg-[#F3F4F6] -m-6 p-6 min-h-screen font-sans">
      <div className="bg-white p-6 rounded shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">
          Location Management
        </h1>
        <hr className="my-4 border-gray-200" />

        {/* Filters Section */}
        <div className="flex justify-between items-center mb-6">
          <div className="relative w-[260px]">
            <Search
              size={16}
              className="absolute left-3 top-3 text-green-500"
            />
            <input
              type="text"
              aria-label="Search city, state or pincode"
              placeholder="Search city, state or pincode..."
              className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg w-full text-sm bg-[#F7F8F9] focus:outline-none focus:ring-1 focus:ring-orange-200"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex gap-3">
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setOpenDropdown(!openDropdown)}
                className="border border-gray-200 bg-white px-6 py-2 rounded-lg text-sm flex items-center gap-2 shadow-sm hover:bg-gray-50 min-w-[140px] justify-between"
              >
                {selectedState} <ChevronDown size={16} />
              </button>
              {openDropdown && (
                <div className="absolute mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto">
                  <div
                    onClick={() => {
                      setSelectedState("State");
                      setOpenDropdown(false);
                    }}
                    className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer border-b"
                  >
                    All States
                  </div>
                  {statesList.map((s, i) => (
                    <div
                      key={i}
                      onClick={() => {
                        setSelectedState(s);
                        setOpenDropdown(false);
                      }}
                      className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                    >
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => navigate("/add-city")}
              className="flex cursor-pointer items-center gap-2 bg-[#E8431A] text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-sm hover:bg-[#D03B15] transition-all"
            >
              <Plus size={16} /> Add City
            </button>
          </div>
        </div>

        {/* Table Section */}
        <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[450px] flex flex-col bg-white">
          <table className="w-full text-sm">
            <thead className="bg-[#F1F2F4]">
              <tr>
                {["Sr.No.", "State", "City", "Pin Code", "Action"].map((h) => (
                  <th
                    key={h}
                    className="p-4 text-center text-sm font-semibold text-gray-900"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <LoaderSpinner />
                  </td>
                </tr>
              ) : error && locations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-20 text-center">
                    <p className="text-sm font-semibold text-red-600">{error}</p>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(getAllLocations({ page: currentPage, limit: PAGE_SIZE }))
                      }
                      className="mt-3 px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-20 text-center text-gray-500 italic"
                  >
                    No matching locations found.
                  </td>
                </tr>
              ) : (
                filteredData.map((row, i) => (
                  <tr
                    key={row._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="p-4 text-center text-gray-700">
                      {(currentPage - 1) * PAGE_SIZE + i + 1}
                    </td>
                    <td className="p-4 text-center text-gray-700">
                      {row.state}
                    </td>
                    <td className="p-4 text-center text-gray-700">
                      {row.city}
                    </td>
                    <td className="p-4 text-center text-gray-700">
                      {row.pinCode}
                    </td>
                    <td className="p-4 text-center text-gray-700">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => {
                            setSelectedRow(row);
                            setShowDeleteModal(true);
                          }}
                          className="text-red-500 cursor-pointer hover:bg-red-50 p-1 rounded transition-colors"
                        >
                          <Trash2 size={18} />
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
        <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-4">
          <p className="text-[#E8431A] font-medium">
            Showing <span className="text-[#E8431A]">{showingFrom}</span> to{" "}
            <span className="text-[#E8431A]">{showingTo}</span> of{" "}
            <span className="text-[#E8431A]">{totalRecords}</span> Entries
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-9 h-9 border border-gray-300 rounded-full flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 transition-all"
              title="Previous Page"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="flex gap-1">{renderPageButtons()}</div>

            <button
              type="button"
              aria-label="Next page"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-9 h-9 border border-gray-300 rounded-full flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 transition-all"
              title="Next Page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Confirm Delete"
        message={`Are you sure you want to delete this location? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setShowDeleteModal(false);
        }}
      />
    </div>
  );
};

export default LocationManagement;
