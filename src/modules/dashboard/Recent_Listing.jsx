import React from "react";
import { useReactTable, getCoreRowModel, flexRender } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

const RecentListings = ({ data: apiData = [] }) => {
  const navigate = useNavigate();
  const [selectedListing, setSelectedListing] = React.useState(null);

  const data = React.useMemo(() => {
    return apiData.map((item) => ({
      name: item.serviceName || "—",
      image: item.image || "https://images.unsplash.com/photo-1581578731548-c64695cc6952",
      category: item.categoryType && item.categoryType.length > 50
        ? item.categoryType.substring(0, 50).trim() + "..."
        : item.categoryType || "—",
      description: item.categoryType || "No description available.",
    }));
  }, [apiData]);

  const columns = React.useMemo(() => [
    {
      accessorKey: "name",
      header: "Service Name",
    },
    {
      accessorKey: "image",
      header: "Images",
      cell: info => (
        <div className="flex justify-center">
          <img
            src={info.row.original.image}
            alt=""
            className="w-10 h-10 object-cover"
          />
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: "Category Type",
    },
    {
      id: "action",
      header: "Action",
      cell: info => (
        <div className="flex justify-center">
          <button
            onClick={() => {
              console.log("Eye button clicked. Row data:", info.row.original);
              setSelectedListing(info.row.original);
            }}
            className="text-[#0088FF] cursor-pointer transition"
          >
            <Eye size={19} />
          </button>
        </div>
      ),
    },
  ], []);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="w-2/3 bg-[#FFFFFF] rounded-[8px] p-4 shadow-[0px_4px_4px_rgba(0,0,0,0.25)]">

      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-[#000000] font-semibold text-[20px]">
          Recent Listings
        </h2>
        <span
          onClick={() => navigate("/service")}
          className="text-[#02227B] text-[16px] font-semibold cursor-pointer"
        >
          See All Listings
        </span>
      </div>

      {/* Table Wrapper */}
      <div className="bg-white rounded-[8px] border border-[#AFAFAF] overflow-hidden">

        {/* Table Header */}
        <table className="w-full text-[14px] table-fixed">
          <thead className="bg-[#E2E2E2]">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    className={`px-4 py-2 font-medium text-[#374151] ${
                      header.column.id === "image" ||
                      header.column.id === "action"
                        ? "text-center"
                        : "text-left"
                    }`}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
        </table>

        {/* Scrollable Body */}
        <div className="max-h-[240px] overflow-y-auto scrollbar-hide">
          <table className="w-full text-[14px] table-fixed">
            <tbody className="bg-[#FFFFFF]">
              {table.getRowModel().rows.map(row => (
                <tr
                  key={row.id}
                  className="border-t border-[#AFAFAF]"
                >
                  {row.getVisibleCells().map(cell => (
                    <td
                      key={cell.id}
                      className={`px-4 py-1 text-[#374151] ${
                        cell.column.id === "image" ||
                        cell.column.id === "action"
                          ? "text-center"
                          : "text-left"
                      }`}
                    >
                      {flexRender(
                        cell.column.columnDef.cell ??
                          cell.column.columnDef.accessorKey,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Listing Details Modal */}
      {selectedListing && (
        <div className="fixed inset-0 bg-[#00000080] backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Image Banner */}
            <div className="relative h-48 w-full bg-slate-100">
              <img
                src={selectedListing.image}
                alt={selectedListing.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedListing(null)}
                className="absolute top-3 right-3 bg-white text-gray-700 hover:text-black w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-colors outline-none cursor-pointer border-none font-bold"
              >
                ✕
              </button>
            </div>
            
            {/* Info Block */}
            <div className="p-6">
              <span className="bg-[#16A34A15] text-[#16A34A] text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
                {selectedListing.category}
              </span>
              <h3 className="text-xl font-bold text-gray-800 mt-3">
                {selectedListing.name}
              </h3>
              <p className="text-sm text-gray-600 mt-4 leading-relaxed font-normal normal-case">
                {selectedListing.description}
              </p>
              
              {/* Footer Actions */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setSelectedListing(null)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-5 py-2 rounded-xl transition-colors cursor-pointer text-sm border-none outline-none"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentListings;