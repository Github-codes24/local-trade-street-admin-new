import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Upload,
  Loader2,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Undo,
  Redo,
} from "lucide-react";
import { toast } from "react-toastify";
import { fetchCategories } from "../../redux/slice/categoryandsubcategory/getBothSlice";
import {
  createBlog,
  clearBlogState,
} from "../../redux/slice/blog/addBlogSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ListItem from "@tiptap/extension-list-item";

const ToolbarBtn = ({ onClick, active, title, children }) => (
  <button
    type="button"
    title={title}
    onMouseDown={(e) => {
      e.preventDefault();
      onClick();
    }}
    className={`p-1.5 rounded cursor-pointer transition-colors ${
      active ? "bg-[#E8431A] text-white" : "text-gray-600 hover:bg-gray-100"
    }`}
  >
    {children}
  </button>
);

const AddBlog = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { categories, catLoading } = useSelector((state) => state.categoryboth);
  const { loading, error, successMessage } = useSelector((state) => state.blog);

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    categoryId: "",
    image: null,
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [titleError, setTitleError] = useState("");
  const [authorError, setAuthorError] = useState("");

  const validateBlogTitle = (val) => {
    if (!val || !val.trim()) return "Blog title is required";
    if (val.trim().length < 5) return "Blog title must be at least 5 characters long";
    if (val.length > 100) return "Blog title cannot exceed 100 characters";
    const pattern = /^(?=.*[a-zA-Z])[a-zA-Z0-9\s?.,'"():-]+$/;
    if (!pattern.test(val)) {
      return "Blog title must contain letters and only use letters, numbers, spaces, and basic punctuation (-, :, ,, ., ?, !, ', \", ())";
    }
    return "";
  };

  const validateAuthorName = (val) => {
    if (!val || !val.trim()) return "Author name is required";
    if (val.trim().length < 2) return "Author name must be at least 2 characters long";
    if (val.length > 50) return "Author name cannot exceed 50 characters";
    const pattern = /^[a-zA-Z\s]+$/;
    if (!pattern.test(val)) {
      return "Author name can only contain alphabets and spaces";
    }
    return "";
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: false,
        orderedList: false,
      }),
      Underline,
      BulletList,
      OrderedList,
      ListItem,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Link.configure({ openOnClick: false }),
    ],
    content: "",
    editorProps: {
      attributes: {
        // Height yahan se badhai hai: min-h-[400px]
        class:
          "min-h-[400px] p-4 text-sm text-gray-700 focus:outline-none prose prose-sm max-w-none overflow-y-auto",
      },
    },
  });

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  useEffect(() => {
    if (successMessage) {
      toast.success("Blog created successfully", { toastId: "add-blog-toast" });
      dispatch(clearBlogState());
      navigate("/blog");
    }
  }, [successMessage, dispatch, navigate]);

  useEffect(() => {
    return () => {
      dispatch(clearBlogState());
    };
  }, [dispatch]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.", { toastId: "add-blog-img-error" });
      e.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB.", { toastId: "add-blog-img-size" });
      e.target.value = "";
      return;
    }
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setFormData((prev) => ({ ...prev, image: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const tErr = validateBlogTitle(formData.title);
    const aErr = validateAuthorName(formData.author);
    if (tErr || aErr) {
      setTitleError(tErr);
      setAuthorError(aErr);
      toast.error("Please resolve the validation errors", { toastId: "add-blog-val-error" });
      return;
    }

    if (!formData.image) {
      toast.warning("Please select an image!", { toastId: "add-blog-img-warn" });
      return;
    }
    const description = editor ? editor.getHTML() : "";
    if (!description || description === "<p></p>") {
      toast.warning("Please write a description!", { toastId: "add-blog-desc-warn" });
      return;
    }
    const data = new FormData();
    data.append("title", formData.title.trim());
    data.append("author", formData.author.trim());
    data.append("categoryId", formData.categoryId);
    data.append("description", description);
    data.append("image", formData.image);
    dispatch(createBlog(data));
  };

  const addLink = () => {
    const url = window.prompt("Enter URL");
    if (url && editor) editor.chain().focus().setLink({ href: url }).run();
  };

  return (
    <div className="bg-white min-h-screen p-6 rounded-lg shadow-sm">
      {/* CSS fix for list visibility */}
      <style>{`
        .ProseMirror ul { list-style-type: disc !important; padding-left: 1.5rem !important; margin: 1rem 0; }
        .ProseMirror ol { list-style-type: decimal !important; padding-left: 1.5rem !important; margin: 1rem 0; }
        .ProseMirror li { display: list-item !important; }
      `}</style>

      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Add New Blog</h1>
      </div>
      <hr className="mt-4 mb-8 border-gray-200" />

      {catLoading ? (
        <div className="flex items-center justify-center py-40">
          <LoaderSpinner />
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="w-full space-y-6 animate-fadeIn"
        >
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {/* Title & Author */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Blog Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={100}
                placeholder="Enter blog title"
                className={`w-full h-12 border rounded-lg px-4 focus:outline-none bg-[#F7F8F9] transition-all ${
                  titleError
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-200 focus:border-[#E8431A]"
                }`}
                value={formData.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({ ...formData, title: val });
                  setTitleError(validateBlogTitle(val));
                }}
                onBlur={(e) => setTitleError(validateBlogTitle(e.target.value))}
                required
              />
              {titleError && (
                <p className="text-red-500 text-xs mt-1">{titleError}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Author Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={50}
                placeholder="Enter author name"
                className={`w-full h-12 border rounded-lg px-4 focus:outline-none bg-[#F7F8F9] transition-all ${
                  authorError
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-200 focus:border-[#E8431A]"
                }`}
                value={formData.author}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({ ...formData, author: val });
                  setAuthorError(validateAuthorName(val));
                }}
                onBlur={(e) => setAuthorError(validateAuthorName(e.target.value))}
                required
              />
              {authorError && (
                <p className="text-red-500 text-xs mt-1">{authorError}</p>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-sm font-semibold mb-1 text-gray-700">
              Category Type <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                className="w-full h-12 border border-gray-200 rounded-lg px-4 focus:outline-none focus:border-[#E8431A] bg-[#F7F8F9] appearance-none cursor-pointer"
                onChange={(e) =>
                  setFormData({ ...formData, categoryId: e.target.value })
                }
                required
                value={formData.categoryId}
              >
                <option value="">Select Category</option>
                {categories &&
                  categories.map((cat) => (
                    <option key={cat._id || cat.id} value={cat._id || cat.id}>
                      {cat.name}
                    </option>
                  ))}
              </select>
              <div className="absolute right-3 top-3 pointer-events-none">
                <div className="border-l border-gray-300 pl-2">
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Blog Image <span className="text-red-500">*</span>
            </label>
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center bg-[#F7F8F9] hover:border-[#E8431A] transition-all cursor-pointer relative group">
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                onChange={handleImageChange}
              />
              {imagePreview ? (
                <div className="flex flex-col items-center gap-3">
                  <img
                    src={imagePreview}
                    alt="Blog preview"
                    className="max-h-48 w-auto rounded-lg object-contain border border-gray-200 bg-white shadow-xs"
                  />
                  <p className="text-sm text-gray-600 font-medium text-center">
                    {formData.image?.name}
                  </p>
                  <p className="text-xs text-gray-400">Click to replace image</p>
                </div>
              ) : (
                <>
                  <div className="p-3 bg-orange-50 rounded-full mb-3 group-hover:scale-110 transition-transform">
                    <Upload className="text-[#E8431A]" size={24} />
                  </div>
                  <p className="text-sm text-gray-600 font-medium text-center">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-400 mt-1 text-center">
                    PNG, JPG or WEBP (Max 2MB)
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Description — TipTap Editor */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Description <span className="text-red-500">*</span>
            </label>
            <div className="border border-gray-200 rounded-lg overflow-hidden focus-within:border-[#E8431A] transition-all bg-[#F7F8F9]">
              {/* Toolbar */}
              {editor && (
                <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-200 bg-white">
                  <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    active={editor.isActive("bold")}
                    title="Bold"
                  >
                    <Bold size={14} />
                  </ToolbarBtn>
                  <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    active={editor.isActive("italic")}
                    title="Italic"
                  >
                    <Italic size={14} />
                  </ToolbarBtn>
                  <ToolbarBtn
                    onClick={() =>
                      editor.chain().focus().toggleUnderline().run()
                    }
                    active={editor.isActive("underline")}
                    title="Underline"
                  >
                    <UnderlineIcon size={14} />
                  </ToolbarBtn>

                  <span className="w-px h-4 bg-gray-300 mx-1" />

                  <ToolbarBtn
                    onClick={() =>
                      editor.chain().focus().toggleHeading({ level: 2 }).run()
                    }
                    active={editor.isActive("heading", { level: 2 })}
                    title="Heading 2"
                  >
                    <Heading2 size={14} />
                  </ToolbarBtn>
                  <ToolbarBtn
                    onClick={() =>
                      editor.chain().focus().toggleHeading({ level: 3 }).run()
                    }
                    active={editor.isActive("heading", { level: 3 })}
                    title="Heading 3"
                  >
                    <Heading3 size={14} />
                  </ToolbarBtn>

                  <span className="w-px h-4 bg-gray-300 mx-1" />

                  <ToolbarBtn
                    onClick={() =>
                      editor.chain().focus().toggleBulletList().run()
                    }
                    active={editor.isActive("bulletList")}
                    title="Bullet List"
                  >
                    <List size={14} />
                  </ToolbarBtn>
                  <ToolbarBtn
                    onClick={() =>
                      editor.chain().focus().toggleOrderedList().run()
                    }
                    active={editor.isActive("orderedList")}
                    title="Numbered List"
                  >
                    <ListOrdered size={14} />
                  </ToolbarBtn>

                  <span className="w-px h-4 bg-gray-300 mx-1" />

                  <ToolbarBtn
                    onClick={() =>
                      editor.chain().focus().setTextAlign("left").run()
                    }
                    active={editor.isActive({ textAlign: "left" })}
                    title="Align Left"
                  >
                    <AlignLeft size={14} />
                  </ToolbarBtn>
                  <ToolbarBtn
                    onClick={() =>
                      editor.chain().focus().setTextAlign("center").run()
                    }
                    active={editor.isActive({ textAlign: "center" })}
                    title="Align Center"
                  >
                    <AlignCenter size={14} />
                  </ToolbarBtn>
                  <ToolbarBtn
                    onClick={() =>
                      editor.chain().focus().setTextAlign("right").run()
                    }
                    active={editor.isActive({ textAlign: "right" })}
                    title="Align Right"
                  >
                    <AlignRight size={14} />
                  </ToolbarBtn>

                  <span className="w-px h-4 bg-gray-300 mx-1" />

                  <ToolbarBtn
                    onClick={addLink}
                    active={editor.isActive("link")}
                    title="Add Link"
                  >
                    <LinkIcon size={14} />
                  </ToolbarBtn>

                  <span className="w-px h-4 bg-gray-300 mx-1" />

                  <ToolbarBtn
                    onClick={() => editor.chain().focus().undo().run()}
                    title="Undo"
                  >
                    <Undo size={14} />
                  </ToolbarBtn>
                  <ToolbarBtn
                    onClick={() => editor.chain().focus().redo().run()}
                    title="Redo"
                  >
                    <Redo size={14} />
                  </ToolbarBtn>
                </div>
              )}
              {/* Editor Content Area */}
              <EditorContent editor={editor} />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4 justify-center">
            <button
              type="submit"
              disabled={loading}
              className="w-44 h-12 bg-[#E8431A] text-white rounded-lg font-bold hover:bg-[#D03B15] transition-all shadow-md active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Submitting...
                </>
              ) : (
                "Submit Blog"
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={loading}
              className="w-44 h-12 border border-gray-200 text-gray-600 rounded-lg font-bold hover:bg-gray-50 transition-all active:scale-95 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AddBlog;
