import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Calendar, Tag, ArrowLeft, User, Clock, BookOpen } from "lucide-react";
import {
  fetchBlogById,
  resetBlogDetail,
} from "../../redux/slice/blog/viewBlogSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

const ViewBlog = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  const { selectedBlog, loading, error } = useSelector(
    (state) => state.blogDetail,
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchBlogById(id));
    }
    return () => dispatch(resetBlogDetail());
  }, [dispatch, id]);

  const formattedDate =
    selectedBlog?.createdAt && !Number.isNaN(new Date(selectedBlog.createdAt).getTime())
      ? new Date(selectedBlog.createdAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "";

  const readTime = selectedBlog?.description
    ? `${Math.ceil(selectedBlog.description.split(" ").length / 200)} min read`
    : "";

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      {/* ── Header ── */}
      <header className="top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="w-full px-4 sm:px-6 h-16 flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-semibold text-gray-800 ">
            Blog Details
          </h1>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="w-full px-4 sm:px-6 py-8 pb-20">
        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
            <LoaderSpinner />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="bg-white border border-red-100 rounded-2xl shadow p-10 text-center max-w-sm w-full">
              <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                ⚠️
              </div>
              <p className="text-red-500 font-semibold text-[15px] mb-6">
                {error}
              </p>
              <div className="flex items-center justify-center gap-3">
                {id && (
                  <button
                    type="button"
                    onClick={() => dispatch(fetchBlogById(id))}
                    className="px-5 py-2.5 border border-gray-300 bg-white text-gray-700 rounded-full font-semibold text-sm hover:bg-gray-50 cursor-pointer"
                  >
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="px-6 py-2.5 bg-[#E8431A] text-white rounded-full font-semibold text-sm hover:bg-[#D03B15] transition-colors duration-200 shadow-md cursor-pointer"
                >
                  Go Back
                </button>
              </div>
            </div>
          </div>
        ) : !selectedBlog ? (
          <div className="flex flex-col items-center justify-center min-h-[500px] gap-3">
            <div className="text-5xl">📄</div>
            <p className="text-gray-400 font-medium text-[15px]">
              No blog data found for this ID.
            </p>
          </div>
        ) : (
          <div className="w-ful mx-auto">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* ── Hero Image: fixed 300px height, professional ── */}
              <div className="relative w-full h-[300px] overflow-hidden bg-gray-100 group flex items-center justify-center">
                {selectedBlog?.image && !imgError ? (
                  <img
                    src={selectedBlog.image}
                    alt={selectedBlog?.title || "Blog cover"}
                    className="w-full h-full object-cover object-center block"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <span className="text-sm font-medium text-gray-400">
                    No Cover Image Available
                  </span>
                )}
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />

                {/* Floating badges */}
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-[#E8431A] px-3 py-1.5 rounded-full text-xs font-bold shadow">
                    <Tag size={12} />
                    {selectedBlog?.categoryId?.name || "Uncategorized"}
                  </span>
                  {readTime && (
                    <span className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm text-white/90 px-3 py-1.5 rounded-full text-xs font-medium">
                      <Clock size={12} />
                      {readTime}
                    </span>
                  )}
                </div>
              </div>

              {/* ── Article Content ── */}
              <div className="px-6 sm:px-8 pt-6 pb-8">
                {/* Meta Row */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-5 pb-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center text-[#E8431A] flex-shrink-0">
                      <User size={13} />
                    </div>
                    <span className="text-sm font-semibold text-gray-700">
                      {selectedBlog?.author || "Admin"}
                    </span>
                  </div>

                  <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:block" />

                  <div className="flex items-center gap-1.5 text-gray-400">
                    <Calendar size={13} />
                    <span className="text-sm">{formattedDate}</span>
                  </div>

                  <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:block" />

                  {readTime && (
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <BookOpen size={13} />
                      <span className="text-sm">{readTime}</span>
                    </div>
                  )}
                </div>

                {/* Title */}
                <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 leading-snug tracking-tight mb-3">
                  {selectedBlog?.title}
                </h2>

                {/* Orange accent */}
                <div className="w-10 h-[3px] bg-gradient-to-r from-[#E8431A] to-green-500 rounded-full mb-5" />

                {/* Body */}
                <div
                  className="text-gray-600 text-[15.5px] leading-[1.85] prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: selectedBlog?.description,
                  }}
                />
              </div>

              {/* Card Footer */}
              <div className="bg-gray-50 border-t border-gray-100 px-6 sm:px-8 py-3 flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-300 uppercase tracking-widest">
                  Published Article
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ViewBlog;
