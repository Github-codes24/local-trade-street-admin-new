// import { useState, useEffect } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import {
//   ArrowLeft,
//   Save,
//   ImagePlus,
//   X,
//   User,
//   Calendar,
//   Tag,
//   Clock,
//   Bold,
//   Italic,
//   Underline as UnderlineIcon,
//   List,
//   ListOrdered,
//   AlignLeft,
//   AlignCenter,
//   AlignRight,
//   Heading2,
//   Heading3,
//   Link as LinkIcon,
//   Undo,
//   Redo,
// } from "lucide-react";
// import { toast } from "react-toastify";
// import LoaderSpinner from "../../components/common/LoaderSpinner";
// import {
//   fetchBlogById,
//   resetBlogDetail,
// } from "../../redux/slice/blog/viewBlogSlice";
// import {
//   updateBlog,
//   resetEditBlog,
// } from "../../redux/slice/blog/updateBlogSlice";

// import { useEditor, EditorContent } from "@tiptap/react";
// import StarterKit from "@tiptap/starter-kit";
// import Underline from "@tiptap/extension-underline";
// import TextAlign from "@tiptap/extension-text-align";
// import Link from "@tiptap/extension-link";

// const ToolbarBtn = ({ onClick, active, title, children }) => (
//   <button
//     type="button"
//     title={title}
//     onMouseDown={(e) => {
//       e.preventDefault();
//       onClick();
//     }}
//     className={`p-1.5 rounded cursor-pointer transition-colors ${
//       active ? "bg-[#E8431A] text-white" : "text-gray-600 hover:bg-gray-100"
//     }`}
//   >
//     {children}
//   </button>
// );

// const EditBlog = () => {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const dispatch = useDispatch();

//   const {
//     selectedBlog,
//     loading: fetchLoading,
//     error: fetchError,
//   } = useSelector((state) => state.blogDetail);
//   const { updateLoading, updateError, updateSuccess } = useSelector(
//     (state) => state.editBlog,
//   );

//   const [formData, setFormData] = useState({
//     title: "",
//     author: "",
//     status: "Approved",
//   });

//   const [imageFile, setImageFile] = useState(null);
//   const [imagePreview, setImagePreview] = useState(null);

//   const editor = useEditor({
//     extensions: [
//       StarterKit,
//       Underline,
//       TextAlign.configure({ types: ["heading", "paragraph"] }),
//       Link.configure({ openOnClick: false }),
//     ],
//     content: "",
//     editorProps: {
//       attributes: {
//         class:
//           "min-h-[200px] px-4 py-3 text-gray-600 text-[15.5px] leading-[1.85] focus:outline-none prose prose-sm max-w-none",
//       },
//     },
//   });

//   useEffect(() => {
//     if (id) dispatch(fetchBlogById(id));
//     return () => {
//       dispatch(resetBlogDetail());
//       dispatch(resetEditBlog());
//     };
//   }, [dispatch, id]);

//   // Load existing blog data into editor
//   useEffect(() => {
//     if (selectedBlog) {
//       setFormData({
//         title: selectedBlog.title || "",
//         author: selectedBlog.author || "Admin",
//         status: "Approved",
//       });
//       setImagePreview(selectedBlog.image || null);
//       if (editor && selectedBlog.description) {
//         editor.commands.setContent(selectedBlog.description);
//       }
//     }
//   }, [selectedBlog, editor]);

//   useEffect(() => {
//     if (updateSuccess) {
//       toast.success("Blog updated successfully!");
//       navigate(-1);
//     }
//   }, [updateSuccess, navigate]);

//   useEffect(() => {
//     if (updateError) toast.error(updateError);
//   }, [updateError]);

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     if (!file.type.startsWith("image/")) {
//       toast.error("Please select a valid image file.");
//       return;
//     }
//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("Image size must be less than 5MB.");
//       return;
//     }
//     setImageFile(file);
//     setImagePreview(URL.createObjectURL(file));
//   };

//   const handleRemoveImage = () => {
//     setImageFile(null);
//     setImagePreview(selectedBlog?.image || null);
//   };

//   const addLink = () => {
//     const url = window.prompt("Enter URL");
//     if (url && editor) editor.chain().focus().setLink({ href: url }).run();
//   };

//   const handleUpdate = (e) => {
//     e.preventDefault();

//     if (!formData.title.trim()) {
//       toast.error("Blog title is required.");
//       return;
//     }

//     const description = editor ? editor.getHTML() : "";
//     if (!description || description === "<p></p>") {
//       toast.error("Blog content is required.");
//       return;
//     }

//     if (!formData.author.trim()) {
//       toast.error("Author name is required.");
//       return;
//     }

//     const data = new FormData();
//     data.append("title", formData.title.trim());
//     data.append("description", description);
//     data.append("author", formData.author.trim());
//     if (imageFile) data.append("image", imageFile);

//     dispatch(updateBlog({ id, formData: data }));
//   };

//   const formattedDate = selectedBlog?.createdAt
//     ? new Date(selectedBlog.createdAt).toLocaleDateString("en-US", {
//         year: "numeric",
//         month: "long",
//         day: "numeric",
//       })
//     : "";

//   // Word count from plain text of editor
//   const plainText = editor ? editor.getText() : "";
//   const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;
//   const readTime =
//     wordCount > 0 ? `${Math.ceil(wordCount / 200)} min read` : "";

//   return (
//     <div className="min-h-screen bg-[#F9F7F4]">
//       {/* Header */}
//       <header className="top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
//         <div className="w-full px-4 sm:px-6 h-16 flex items-center gap-4">
//           <button
//             type="button"
//             onClick={() => navigate(-1)}
//             className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
//           >
//             <ArrowLeft size={17} />
//           </button>
//           <h1 className="text-2xl font-semibold text-gray-800">Edit Blog</h1>
//         </div>
//       </header>

//       {/* Main */}
//       <main className="w-full px-4 sm:px-6 py-8 pb-20">
//         {fetchLoading ? (
//           <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
//             <LoaderSpinner />
//           </div>
//         ) : fetchError ? (
//           <div className="flex items-center justify-center min-h-[500px]">
//             <div className="bg-white border border-red-100 rounded-2xl shadow p-10 text-center max-w-sm w-full">
//               <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
//                 ⚠️
//               </div>
//               <p className="text-red-500 font-semibold text-[15px] mb-6">
//                 {fetchError}
//               </p>
//               <button
//                 onClick={() => navigate(-1)}
//                 className="px-6 py-2.5 bg-[#E8431A] text-white rounded-full font-semibold text-sm hover:bg-[#D03B15] transition-colors duration-200 shadow-md"
//               >
//                 Go Back
//               </button>
//             </div>
//           </div>
//         ) : (
//           <form onSubmit={handleUpdate}>
//             <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
//               {/* Hero Image */}
//               <div className="relative w-full h-[300px] overflow-hidden bg-gray-100 group">
//                 {imagePreview ? (
//                   <>
//                     <img
//                       src={imagePreview}
//                       alt="Blog cover"
//                       className="w-full h-full object-cover object-center block"
//                       onError={(e) => {
//                         e.target.src =
//                           "https://placehold.co/800x300/e2e8f0/94a3b8?text=No+Image";
//                       }}
//                     />
//                     <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
//                     <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3">
//                       <label className="flex items-center gap-2 px-4 py-2 bg-white text-gray-800 rounded-lg text-sm font-semibold cursor-pointer hover:bg-gray-100 transition-colors shadow-md">
//                         <ImagePlus size={15} />
//                         Change Image
//                         <input
//                           type="file"
//                           accept="image/*"
//                           className="hidden"
//                           onChange={handleImageChange}
//                         />
//                       </label>
//                       {imageFile && (
//                         <button
//                           type="button"
//                           onClick={handleRemoveImage}
//                           className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors shadow-md"
//                         >
//                           <X size={15} />
//                           Revert
//                         </button>
//                       )}
//                     </div>
//                     {imageFile && (
//                       <span className="absolute top-3 left-4 bg-[#E8431A] text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
//                         New Image
//                       </span>
//                     )}
//                     <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
//                       <span className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-[#E8431A] px-3 py-1.5 rounded-full text-xs font-bold shadow">
//                         <Tag size={12} />
//                         {selectedBlog?.categoryId?.name || "Uncategorized"}
//                       </span>
//                       {readTime && (
//                         <span className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm text-white/90 px-3 py-1.5 rounded-full text-xs font-medium">
//                           <Clock size={12} />
//                           {readTime}
//                         </span>
//                       )}
//                     </div>
//                   </>
//                 ) : (
//                   <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-gray-50 transition-colors group/upload">
//                     <ImagePlus
//                       size={32}
//                       className="text-gray-300 group-hover/upload:text-[#E8431A] mb-2 transition-colors"
//                     />
//                     <p className="text-sm text-gray-400 font-medium group-hover/upload:text-[#E8431A] transition-colors">
//                       Click to upload cover image
//                     </p>
//                     <p className="text-xs text-gray-300 mt-1">
//                       PNG, JPG, WEBP up to 5MB
//                     </p>
//                     <input
//                       type="file"
//                       accept="image/*"
//                       className="hidden"
//                       onChange={handleImageChange}
//                     />
//                   </label>
//                 )}
//               </div>

//               {/* Form Fields */}
//               <div className="px-6 sm:px-8 pt-6 pb-8 space-y-5">
//                 {/* Meta Row */}
//                 <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-5 border-b border-gray-100">
//                   <div className="flex items-center gap-2">
//                     <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-[#E8431A] flex-shrink-0">
//                       <User size={14} />
//                     </div>
//                     <div className="flex flex-col">
//                       <span className="text-[10px] text-gray-400 uppercase font-bold tracking-tight leading-none mb-1">
//                         Author Name
//                       </span>
//                       <input
//                         type="text"
//                         value={formData.author}
//                         onChange={(e) =>
//                           setFormData({ ...formData, author: e.target.value })
//                         }
//                         className="text-sm font-bold text-gray-700 bg-transparent border-0 border-b border-transparent focus:border-[#E8431A] outline-none transition-colors w-32"
//                         placeholder="Author name..."
//                       />
//                     </div>
//                   </div>
//                   <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:block" />
//                   <div className="flex items-center gap-1.5 text-gray-400">
//                     <Calendar size={13} />
//                     <span className="text-sm font-medium">{formattedDate}</span>
//                   </div>
//                 </div>

//                 {/* Title Input */}
//                 <div>
//                   <input
//                     type="text"
//                     value={formData.title}
//                     placeholder="Enter blog title..."
//                     className="w-full text-xl sm:text-2xl font-extrabold text-gray-900 leading-snug tracking-tight placeholder-gray-300 border-0 border-b-2 border-transparent focus:border-[#E8431A] outline-none bg-transparent pb-1 transition-colors duration-200"
//                     onChange={(e) =>
//                       setFormData({ ...formData, title: e.target.value })
//                     }
//                   />
//                 </div>

//                 <div className="w-10 h-[3px] bg-gradient-to-r from-[#E8431A] to-green-500 rounded-full" />

//                 {/* Description — TipTap Editor */}
//                 <div>
//                   <div className="border border-gray-200 rounded-xl overflow-hidden focus-within:border-[#E8431A] transition-all">
//                     {/* Toolbar */}
//                     {editor && (
//                       <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-200 bg-gray-50">
//                         <ToolbarBtn
//                           onClick={() =>
//                             editor.chain().focus().toggleBold().run()
//                           }
//                           active={editor.isActive("bold")}
//                           title="Bold"
//                         >
//                           <Bold size={14} />
//                         </ToolbarBtn>
//                         <ToolbarBtn
//                           onClick={() =>
//                             editor.chain().focus().toggleItalic().run()
//                           }
//                           active={editor.isActive("italic")}
//                           title="Italic"
//                         >
//                           <Italic size={14} />
//                         </ToolbarBtn>
//                         <ToolbarBtn
//                           onClick={() =>
//                             editor.chain().focus().toggleUnderline().run()
//                           }
//                           active={editor.isActive("underline")}
//                           title="Underline"
//                         >
//                           <UnderlineIcon size={14} />
//                         </ToolbarBtn>

//                         <span className="w-px h-4 bg-gray-300 mx-1" />

//                         <ToolbarBtn
//                           onClick={() =>
//                             editor
//                               .chain()
//                               .focus()
//                               .toggleHeading({ level: 2 })
//                               .run()
//                           }
//                           active={editor.isActive("heading", { level: 2 })}
//                           title="Heading 2"
//                         >
//                           <Heading2 size={14} />
//                         </ToolbarBtn>
//                         <ToolbarBtn
//                           onClick={() =>
//                             editor
//                               .chain()
//                               .focus()
//                               .toggleHeading({ level: 3 })
//                               .run()
//                           }
//                           active={editor.isActive("heading", { level: 3 })}
//                           title="Heading 3"
//                         >
//                           <Heading3 size={14} />
//                         </ToolbarBtn>

//                         <span className="w-px h-4 bg-gray-300 mx-1" />

//                         <ToolbarBtn
//                           onClick={() =>
//                             editor.chain().focus().toggleBulletList().run()
//                           }
//                           active={editor.isActive("bulletList")}
//                           title="Bullet List"
//                         >
//                           <List size={14} />
//                         </ToolbarBtn>
//                         <ToolbarBtn
//                           onClick={() =>
//                             editor.chain().focus().toggleOrderedList().run()
//                           }
//                           active={editor.isActive("orderedList")}
//                           title="Numbered List"
//                         >
//                           <ListOrdered size={14} />
//                         </ToolbarBtn>

//                         <span className="w-px h-4 bg-gray-300 mx-1" />

//                         <ToolbarBtn
//                           onClick={() =>
//                             editor.chain().focus().setTextAlign("left").run()
//                           }
//                           active={editor.isActive({ textAlign: "left" })}
//                           title="Align Left"
//                         >
//                           <AlignLeft size={14} />
//                         </ToolbarBtn>
//                         <ToolbarBtn
//                           onClick={() =>
//                             editor.chain().focus().setTextAlign("center").run()
//                           }
//                           active={editor.isActive({ textAlign: "center" })}
//                           title="Align Center"
//                         >
//                           <AlignCenter size={14} />
//                         </ToolbarBtn>
//                         <ToolbarBtn
//                           onClick={() =>
//                             editor.chain().focus().setTextAlign("right").run()
//                           }
//                           active={editor.isActive({ textAlign: "right" })}
//                           title="Align Right"
//                         >
//                           <AlignRight size={14} />
//                         </ToolbarBtn>

//                         <span className="w-px h-4 bg-gray-300 mx-1" />

//                         <ToolbarBtn
//                           onClick={addLink}
//                           active={editor.isActive("link")}
//                           title="Add Link"
//                         >
//                           <LinkIcon size={14} />
//                         </ToolbarBtn>

//                         <span className="w-px h-4 bg-gray-300 mx-1" />

//                         <ToolbarBtn
//                           onClick={() => editor.chain().focus().undo().run()}
//                           active={false}
//                           title="Undo"
//                         >
//                           <Undo size={14} />
//                         </ToolbarBtn>
//                         <ToolbarBtn
//                           onClick={() => editor.chain().focus().redo().run()}
//                           active={false}
//                           title="Redo"
//                         >
//                           <Redo size={14} />
//                         </ToolbarBtn>
//                       </div>
//                     )}
//                     {/* Editor Area */}
//                     <EditorContent editor={editor} />
//                   </div>
//                   <p className="text-xs text-gray-300 text-right mt-1 font-medium">
//                     {wordCount} words
//                   </p>
//                 </div>
//               </div>

//               {/* Card Footer */}
//               <div className="bg-gray-50 border-t border-gray-100 px-6 sm:px-8 py-3 flex items-center justify-between gap-4 flex-wrap">
//                 <span className="text-[11px] font-bold text-gray-300 uppercase tracking-widest">
//                   Editing Article
//                 </span>
//                 <div className="flex items-center gap-3">
//                   <button
//                     type="button"
//                     disabled={updateLoading}
//                     onClick={() => navigate(-1)}
//                     className="px-5 h-9 border border-gray-200 rounded-lg text-sm font-bold text-gray-500 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     disabled={updateLoading}
//                     className="flex cursor-pointer items-center gap-2 px-6 h-9 bg-[#E8431A] text-white rounded-lg text-sm font-bold hover:bg-[#D03B15] transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
//                   >
//                     {updateLoading ? (
//                       <>
//                         <svg
//                           className="animate-spin h-4 w-4 text-white"
//                           xmlns="http://www.w3.org/2000/svg"
//                           fill="none"
//                           viewBox="0 0 24 24"
//                         >
//                           <circle
//                             className="opacity-25"
//                             cx="12"
//                             cy="12"
//                             r="10"
//                             stroke="currentColor"
//                             strokeWidth="4"
//                           />
//                           <path
//                             className="opacity-75"
//                             fill="currentColor"
//                             d="M4 12a8 8 0 018-8v8H4z"
//                           />
//                         </svg>
//                         Saving...
//                       </>
//                     ) : (
//                       <>
//                         <Save size={15} />
//                         Save Changes
//                       </>
//                     )}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </form>
//         )}
//       </main>
//     </div>
//   );
// };

// export default EditBlog;

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Save,
  ImagePlus,
  X,
  User,
  Calendar,
  Tag,
  Clock,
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
import LoaderSpinner from "../../components/common/LoaderSpinner";
import {
  fetchBlogById,
  resetBlogDetail,
} from "../../redux/slice/blog/viewBlogSlice";
import {
  updateBlog,
  resetEditBlog,
} from "../../redux/slice/blog/updateBlogSlice";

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

const EditBlog = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  const {
    selectedBlog,
    loading: fetchLoading,
    error: fetchError,
  } = useSelector((state) => state.blogDetail);
  const { updateLoading, updateError, updateSuccess } = useSelector(
    (state) => state.editBlog,
  );

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    status: "Approved",
  });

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

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imgError, setImgError] = useState(false);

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
        // Height updated to min-h-[400px]
        class:
          "min-h-[400px] px-4 py-3 text-gray-600 text-[15.5px] leading-[1.85] focus:outline-none prose prose-sm max-w-none overflow-y-auto",
      },
    },
  });

  useEffect(() => {
    if (id) dispatch(fetchBlogById(id));
    return () => {
      dispatch(resetBlogDetail());
      dispatch(resetEditBlog());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (selectedBlog) {
      setFormData({
        title: selectedBlog.title || "",
        author: selectedBlog.author || "Admin",
        status: "Approved",
      });
      setImagePreview(selectedBlog.image || null);
      if (editor && selectedBlog.description) {
        editor.commands.setContent(selectedBlog.description);
      }
    }
  }, [selectedBlog, editor]);

  useEffect(() => {
    if (updateSuccess) {
      toast.success("Blog updated successfully!", { toastId: "edit-blog-toast" });
      navigate(-1);
    }
  }, [updateSuccess, navigate]);

  useEffect(() => {
    if (updateError) toast.error(updateError, { toastId: "edit-blog-toast" });
  }, [updateError]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.", { toastId: "edit-blog-img-error" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.", { toastId: "edit-blog-img-size-error" });
      return;
    }
    setImgError(false);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(selectedBlog?.image || null);
  };

  const addLink = () => {
    const url = window.prompt("Enter URL");
    if (url && editor) editor.chain().focus().setLink({ href: url }).run();
  };

  const handleUpdate = (e) => {
    e.preventDefault();

    const tErr = validateBlogTitle(formData.title);
    const aErr = validateAuthorName(formData.author);
    if (tErr || aErr) {
      setTitleError(tErr);
      setAuthorError(aErr);
      toast.error("Please resolve the validation errors", { toastId: "edit-blog-val-error" });
      return;
    }

    const description = editor ? editor.getHTML() : "";
    if (!description || description === "<p></p>") {
      toast.error("Blog content is required.", { toastId: "edit-blog-desc-error" });
      return;
    }

    const data = new FormData();
    data.append("title", formData.title.trim());
    data.append("description", description);
    data.append("author", formData.author.trim());
    if (imageFile) data.append("image", imageFile);

    dispatch(updateBlog({ id, formData: data }));
  };

  const formattedDate = selectedBlog?.createdAt
    ? new Date(selectedBlog.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  const plainText = editor ? editor.getText() : "";
  const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;
  const readTime =
    wordCount > 0 ? `${Math.ceil(wordCount / 200)} min read` : "";

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      {/* CSS fix for list visibility */}
      <style>{`
        .ProseMirror ul { list-style-type: disc !important; padding-left: 1.5rem !important; margin: 1rem 0; }
        .ProseMirror ol { list-style-type: decimal !important; padding-left: 1.5rem !important; margin: 1rem 0; }
        .ProseMirror li { display: list-item !important; }
      `}</style>

      {/* Header */}
      <header className="top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="w-full px-4 sm:px-6 h-16 flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-semibold text-gray-800">Edit Blog</h1>
        </div>
      </header>

      {/* Main */}
      <main className="w-full px-4 sm:px-6 py-8 pb-20">
        {fetchLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
            <LoaderSpinner />
          </div>
        ) : fetchError ? (
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="bg-white border border-red-100 rounded-2xl shadow p-10 text-center max-w-sm w-full">
              <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                ⚠️
              </div>
              <p className="text-red-500 font-semibold text-[15px] mb-6">
                {fetchError}
              </p>
              <button
                onClick={() => navigate(-1)}
                className="px-6 py-2.5 bg-[#E8431A] text-white rounded-full font-semibold text-sm hover:bg-[#D03B15] transition-colors duration-200 shadow-md"
              >
                Go Back
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpdate}>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Hero Image */}
              <div className="relative w-full h-[300px] overflow-hidden bg-gray-100 group">
                {imagePreview && !imgError ? (
                  <>
                    <img
                      src={imagePreview}
                      alt="Blog cover"
                      className="w-full h-full object-cover object-center block"
                      onError={() => setImgError(true)}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3">
                      <label className="flex items-center gap-2 px-4 py-2 bg-white text-gray-800 rounded-lg text-sm font-semibold cursor-pointer hover:bg-gray-100 transition-colors shadow-md">
                        <ImagePlus size={15} />
                        Change Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageChange}
                        />
                      </label>
                      {imageFile && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors shadow-md"
                        >
                          <X size={15} />
                          Revert
                        </button>
                      )}
                    </div>
                    {imageFile && (
                      <span className="absolute top-3 left-4 bg-[#E8431A] text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                        New Image
                      </span>
                    )}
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
                  </>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-gray-50 transition-colors group/upload">
                    <ImagePlus
                      size={32}
                      className="text-gray-300 group-hover/upload:text-[#E8431A] mb-2 transition-colors"
                    />
                    <p className="text-sm text-gray-400 font-medium group-hover/upload:text-[#E8431A] transition-colors">
                      Click to upload cover image
                    </p>
                    <p className="text-xs text-gray-300 mt-1">
                      PNG, JPG, WEBP up to 5MB
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </label>
                )}
              </div>

              {/* Form Fields */}
              <div className="px-6 sm:px-8 pt-6 pb-8 space-y-5">
                {/* Meta Row */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-[#E8431A] flex-shrink-0">
                      <User size={14} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-400 uppercase font-bold tracking-tight leading-none mb-1">
                        Author Name
                      </span>
                      <input
                        type="text"
                        maxLength={50}
                        value={formData.author}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData({ ...formData, author: val });
                          setAuthorError(validateAuthorName(val));
                        }}
                        onBlur={(e) => setAuthorError(validateAuthorName(e.target.value))}
                        className={`text-sm font-bold text-gray-700 bg-transparent border-0 border-b outline-none transition-colors w-32 ${
                          authorError
                            ? "border-red-500 focus:border-red-500"
                            : "border-transparent focus:border-[#E8431A]"
                        }`}
                        placeholder="Author name..."
                      />
                      {authorError && (
                        <p className="text-red-500 text-[10px] mt-0.5 max-w-[200px] leading-tight">
                          {authorError}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:block" />
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <Calendar size={13} />
                    <span className="text-sm font-medium">{formattedDate}</span>
                  </div>
                </div>

                {/* Title Input */}
                <div>
                  <input
                    type="text"
                    maxLength={100}
                    value={formData.title}
                    placeholder="Enter blog title..."
                    className={`w-full text-xl sm:text-2xl font-extrabold text-gray-900 leading-snug tracking-tight placeholder-gray-300 border-0 border-b-2 outline-none bg-transparent pb-1 transition-colors duration-200 ${
                      titleError
                        ? "border-red-500 focus:border-red-500"
                        : "border-transparent focus:border-[#E8431A]"
                    }`}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({ ...formData, title: val });
                      setTitleError(validateBlogTitle(val));
                    }}
                    onBlur={(e) => setTitleError(validateBlogTitle(e.target.value))}
                  />
                  {titleError && (
                    <p className="text-red-500 text-xs mt-1">{titleError}</p>
                  )}
                </div>

                <div className="w-10 h-[3px] bg-gradient-to-r from-[#E8431A] to-green-500 rounded-full" />

                {/* Description — TipTap Editor */}
                <div>
                  <div className="border border-gray-200 rounded-xl overflow-hidden focus-within:border-[#E8431A] transition-all">
                    {/* Toolbar */}
                    {editor && (
                      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-200 bg-gray-50">
                        <ToolbarBtn
                          onClick={() =>
                            editor.chain().focus().toggleBold().run()
                          }
                          active={editor.isActive("bold")}
                          title="Bold"
                        >
                          <Bold size={14} />
                        </ToolbarBtn>
                        <ToolbarBtn
                          onClick={() =>
                            editor.chain().focus().toggleItalic().run()
                          }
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
                          onClick={() => editor.chain().focus().toggleBulletList().run()}
                          active={editor.isActive("bulletList")}
                          title="Bullet List"
                        >
                          <List size={14} />
                        </ToolbarBtn>
                        <ToolbarBtn
                          onClick={() => editor.chain().focus().toggleOrderedList().run()}
                          active={editor.isActive("orderedList")}
                          title="Numbered List"
                        >
                          <ListOrdered size={14} />
                        </ToolbarBtn>

                        <span className="w-px h-4 bg-gray-300 mx-1" />

                        <ToolbarBtn
                          onClick={() => editor.chain().focus().setTextAlign("left").run()}
                          active={editor.isActive({ textAlign: "left" })}
                          title="Align Left"
                        >
                          <AlignLeft size={14} />
                        </ToolbarBtn>
                        <ToolbarBtn
                          onClick={() => editor.chain().focus().setTextAlign("center").run()}
                          active={editor.isActive({ textAlign: "center" })}
                          title="Align Center"
                        >
                          <AlignCenter size={14} />
                        </ToolbarBtn>
                        <ToolbarBtn
                          onClick={() => editor.chain().focus().setTextAlign("right").run()}
                          active={editor.isActive({ textAlign: "right" })}
                          title="Align Right"
                        >
                          <AlignRight size={14} />
                        </ToolbarBtn>

                        <span className="w-px h-4 bg-gray-300 mx-1" />

                        <ToolbarBtn onClick={addLink} active={editor.isActive("link")} title="Add Link">
                          <LinkIcon size={14} />
                        </ToolbarBtn>

                        <span className="w-px h-4 bg-gray-300 mx-1" />

                        <ToolbarBtn onClick={() => editor.chain().focus().undo().run()} title="Undo">
                          <Undo size={14} />
                        </ToolbarBtn>
                        <ToolbarBtn onClick={() => editor.chain().focus().redo().run()} title="Redo">
                          <Redo size={14} />
                        </ToolbarBtn>
                      </div>
                    )}
                    {/* Editor Content Area */}
                    <EditorContent editor={editor} />
                  </div>
                  <p className="text-xs text-gray-300 text-right mt-1 font-medium">
                    {wordCount} words
                  </p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="bg-gray-50 border-t border-gray-100 px-6 sm:px-8 py-3 flex items-center justify-between gap-4 flex-wrap">
                <span className="text-[11px] font-bold text-gray-300 uppercase tracking-widest">
                  Editing Article
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={updateLoading}
                    onClick={() => navigate(-1)}
                    className="px-5 h-9 border border-gray-200 rounded-lg text-sm font-bold text-gray-500 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateLoading}
                    className="flex cursor-pointer items-center gap-2 px-6 h-9 bg-[#E8431A] text-white rounded-lg text-sm font-bold hover:bg-[#D03B15] transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
                  >
                    {updateLoading ? (
                      <>
                        <svg
                          className="animate-spin h-4 w-4 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8H4z"
                          />
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={15} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};

export default EditBlog;