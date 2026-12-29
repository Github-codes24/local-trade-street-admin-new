import React, { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Globe,
  MapPin,
  Building2,
  Landmark,
  Home,
  Search,
  Loader2,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import {
  fetchStates,
  fetchCities,
  fetchSubdistricts,
  fetchVillages,
} from "../../redux/slice/bannermanagement/stateAndCitySlice";
import { lookupPincodeApi } from "../../services/indiaPincodeService";
import { searchLgdLocations } from "../../services/lgdLocationService";
import {
  fetchPageLocations,
  fetchCategories,
  fetchSubcategories,
} from "../../redux/slice/bannermanagement/bannerCategoryPagesSlice";
import { addBanner, resetBannerState } from "../../redux/slice/bannermanagement/addBannerSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import SearchableSelect from "../../components/common/SearchableSelect";
import BannerLivePreview from "./BannerLivePreview";
import BannerButtonBuilder from "./BannerButtonBuilder";
import BannerCropModal from "./BannerCropModal";

const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

const ImageUploadBox = ({ onRemove, onChange, preview }) => {
  const inputRef = useRef();

  return (
    <div className="relative group flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 hover:border-[#E8431A] transition-all w-[140px] h-[120px]">
      {preview ? (
        <>
          <img
            src={preview}
            alt="preview"
            className="w-full h-full object-cover rounded-xl"
          />
          <button
            type="button"
            onClick={onRemove}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center shadow z-10 hover:bg-red-600 transition-colors cursor-pointer text-xs font-bold leading-none"
            title="Remove image"
          >
            ×
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current.click()}
          className="flex flex-col items-center gap-1 w-full h-full justify-center cursor-pointer"
        >
          <span className="text-3xl text-[#E8431A] leading-none">+</span>
          <span className="text-[11px] text-gray-400 font-bold uppercase">
            Add Image
          </span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            onChange(e.target.files[0]);
            e.target.value = "";
          }
        }}
      />
    </div>
  );
};

const AddBannerManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    states,
    statesLoading,
    cities,
    citiesLoading,
    subdistricts,
    subdistrictsLoading,
    villages,
    villagesLoading,
  } = useSelector((state) => state.stateandcity);
  const {
    pageLocations,
    categories,
    subcategories,
    loading: pageDataLoading,
  } = useSelector((state) => state.bannerPageCategory);
  const { loading: submitLoading, success, error } = useSelector((state) => state.addBanner);

  // Geographic Target Scope: "all-india" | "state" | "district" | "subdistrict" | "village"
  const [targetScope, setTargetScope] = useState("all-india");
  const [selectedState, setSelectedState] = useState("");
  const [selectedStateName, setSelectedStateName] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedDistrictName, setSelectedDistrictName] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedSubdistrict, setSelectedSubdistrict] = useState("");
  const [selectedSubdistrictName, setSelectedSubdistrictName] = useState("");
  const [selectedVillage, setSelectedVillage] = useState("");
  const [selectedVillageName, setSelectedVillageName] = useState("");
  const [pincode, setPincode] = useState("");

  // Quick PIN / Fast Search auto-fill state
  const [quickQuery, setQuickQuery] = useState("");
  const [quickLoading, setQuickLoading] = useState(false);
  const [quickSuccess, setQuickSuccess] = useState("");
  const [quickError, setQuickError] = useState("");

  const [pageLocation, setPageLocation] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [buttons, setButtons] = useState([]);
  const [images, setImages] = useState([]);

  const [titleError, setTitleError] = useState("");
  const [subtitleError, setSubtitleError] = useState("");
  const [buttonErrors, setButtonErrors] = useState([]);
  const [stateError, setStateError] = useState("");
  const [districtError, setDistrictError] = useState("");
  const [subdistrictError, setSubdistrictError] = useState("");
  const [villageError, setVillageError] = useState("");
  const [pageLocationError, setPageLocationError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [subcategoryError, setSubcategoryError] = useState("");
  const [imageError, setImageError] = useState("");

  const validateTitle = (val) => {
    if (!val || !val.trim()) return "";
    if (val.trim().length > 80) return "Title cannot exceed 80 characters";
    return "";
  };

  const validateSubtitle = (val) => {
    if (!val || !val.trim()) return "";
    if (val.trim().length > 120) return "Subtitle cannot exceed 120 characters";
    return "";
  };

  useEffect(() => {
    dispatch(fetchStates());
    dispatch(fetchPageLocations());
    dispatch(fetchCategories());
  }, [dispatch]);

  // When State changes: fetch Districts
  useEffect(() => {
    if (selectedState || selectedStateName) {
      dispatch(fetchCities(selectedState || selectedStateName));
    }
  }, [selectedState, selectedStateName, dispatch]);

  // When District changes: fetch Sub-districts (Talukas)
  useEffect(() => {
    if (selectedDistrict || selectedDistrictName) {
      dispatch(fetchSubdistricts(selectedDistrict || selectedDistrictName));
    }
  }, [selectedDistrict, selectedDistrictName, dispatch]);

  // When Sub-district changes: fetch Villages
  useEffect(() => {
    if (selectedSubdistrict || selectedSubdistrictName) {
      dispatch(
        fetchVillages({
          subdistrict: selectedSubdistrict || selectedSubdistrictName,
          limit: 1000,
        })
      );
    }
  }, [selectedSubdistrict, selectedSubdistrictName, dispatch]);

  useEffect(() => {
    if (
      selectedCategory &&
      (pageLocation?.toLowerCase() === "category" ||
        pageLocation?.toLowerCase() === "subcategory")
    ) {
      dispatch(fetchSubcategories(selectedCategory));
    }
  }, [selectedCategory, pageLocation, dispatch]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        dispatch(resetBannerState());
        navigate(-1);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [success, dispatch, navigate]);

  useEffect(() => {
    return () => {
      dispatch(resetBannerState());
    };
  }, [dispatch]);

  useEffect(() => {
    return () => {
      images.forEach((img) => {
        if (img?.preview) URL.revokeObjectURL(img.preview);
      });
    };
  }, [images]);

  // Options for SearchableSelect
  const stateOptions = useMemo(() => {
    return (states || []).map((s) => ({
      value: String(s.code || s.stateCode || s.isoCode || s.name),
      label: s.name,
      raw: s,
    }));
  }, [states]);

  const districtOptions = useMemo(() => {
    return (cities || []).map((c) => ({
      value: String(c.code || c.districtCode || c.name),
      label: c.name,
      raw: c,
    }));
  }, [cities]);

  const subdistrictOptions = useMemo(() => {
    return (subdistricts || []).map((sd) => ({
      value: String(sd.code || sd.subdistrictCode || sd.name),
      label: sd.name,
      raw: sd,
    }));
  }, [subdistricts]);

  const villageOptions = useMemo(() => {
    return (villages || []).map((v) => ({
      value: String(v.code || v.villageCode || v.name),
      label: v.name,
      raw: v,
    }));
  }, [villages]);

  const currentCategoryObj = useMemo(() => {
    return (categories || []).find((c) => (c._id || c.id || c.value) === selectedCategory);
  }, [categories, selectedCategory]);

  const currentSubcategoryObj = useMemo(() => {
    return (subcategories || []).find(
      (sc) => (sc.value || sc._id || sc.id) === selectedSubcategory
    );
  }, [subcategories, selectedSubcategory]);

  const handleStateSelect = (val, rawObj) => {
    const sObj =
      rawObj ||
      states.find(
        (s) =>
          String(s.code || s.stateCode || s.isoCode || s.name).toLowerCase() ===
          String(val).toLowerCase()
      );
    const code = sObj ? String(sObj.code || sObj.stateCode || sObj.isoCode || val) : String(val);
    const name = sObj ? sObj.name : val;
    setSelectedState(code);
    setSelectedStateName(name);
    setSelectedDistrict("");
    setSelectedDistrictName("");
    setSelectedCity("");
    setSelectedSubdistrict("");
    setSelectedSubdistrictName("");
    setSelectedVillage("");
    setSelectedVillageName("");
    setStateError("");
    setDistrictError("");
    setSubdistrictError("");
    setVillageError("");
  };

  const handleDistrictSelect = (val, rawObj) => {
    const dObj =
      rawObj ||
      cities.find(
        (c) =>
          String(c.code || c.districtCode || c.name).toLowerCase() ===
          String(val).toLowerCase()
      );
    const code = dObj ? String(dObj.code || dObj.districtCode || val) : String(val);
    const name = dObj ? dObj.name : val;
    setSelectedDistrict(code);
    setSelectedDistrictName(name);
    setSelectedCity(name);
    setSelectedSubdistrict("");
    setSelectedSubdistrictName("");
    setSelectedVillage("");
    setSelectedVillageName("");
    setDistrictError("");
    setSubdistrictError("");
    setVillageError("");
  };

  const handleSubdistrictSelect = (val, rawObj) => {
    const sdObj =
      rawObj ||
      subdistricts.find(
        (sd) =>
          String(sd.code || sd.subdistrictCode || sd.name).toLowerCase() ===
          String(val).toLowerCase()
      );
    const code = sdObj ? String(sdObj.code || sdObj.subdistrictCode || val) : String(val);
    const name = sdObj ? sdObj.name : val;
    setSelectedSubdistrict(code);
    setSelectedSubdistrictName(name);
    setSelectedVillage("");
    setSelectedVillageName("");
    setSubdistrictError("");
    setVillageError("");
  };

  const handleVillageSelect = (val, rawObj) => {
    const vObj =
      rawObj ||
      villages.find(
        (v) =>
          String(v.code || v.villageCode || v.name).toLowerCase() ===
          String(val).toLowerCase()
      );
    const code = vObj ? String(vObj.code || vObj.villageCode || val) : String(val);
    const name = vObj ? vObj.name : val;
    setSelectedVillage(code);
    setSelectedVillageName(name);
    setVillageError("");
  };

  // Quick Auto-Fill Handler using PIN code or Search keyword
  const handleQuickAutoFill = async () => {
    const q = quickQuery.trim();
    if (!q) {
      setQuickError("Please enter a 6-digit PIN code or location keyword.");
      return;
    }
    setQuickLoading(true);
    setQuickError("");
    setQuickSuccess("");

    try {
      if (/^\d{6}$/.test(q)) {
        const pinData = await lookupPincodeApi(q);
        if (pinData) {
          const sName = pinData.state || pinData.stateName || "";
          const sCode = String(pinData.stateCode || pinData.stateLgdCode || "");
          const dName = pinData.district || pinData.districtName || "";
          const dCode = String(pinData.districtCode || pinData.districtLgdCode || "");
          const sdName = pinData.subdistrict || pinData.subdistrictName || pinData.taluka || "";
          const sdCode = String(pinData.subdistrictCode || pinData.subdistrictLgdCode || "");
          const vName = pinData.village || pinData.villageName || "";
          const vCode = String(pinData.villageCode || pinData.villageLgdCode || "");

          setSelectedState(sCode || sName);
          setSelectedStateName(sName);
          setSelectedDistrict(dCode || dName);
          setSelectedDistrictName(dName);
          setSelectedCity(dName);
          setSelectedSubdistrict(sdCode || sdName);
          setSelectedSubdistrictName(sdName);
          setSelectedVillage(vCode || vName);
          setSelectedVillageName(vName);
          setPincode(q);

          if (vName) setTargetScope("village");
          else if (sdName) setTargetScope("subdistrict");
          else if (dName) setTargetScope("district");
          else setTargetScope("state");

          setQuickSuccess(
            `Auto-filled: ${[vName, sdName, dName, sName, q].filter(Boolean).join(", ")}`
          );
          setStateError("");
          setDistrictError("");
          setSubdistrictError("");
          setVillageError("");
        } else {
          setQuickError(`No administrative data found for PIN ${q}`);
        }
      } else {
        const results = await searchLgdLocations(q, { limit: 1 });
        if (Array.isArray(results) && results.length > 0) {
          const match = results[0];
          const sName = match.stateName || match.state || "";
          const sCode = String(match.stateCode || "");
          const dName = match.districtName || match.district || "";
          const dCode = String(match.districtCode || "");
          const sdName = match.subdistrictName || match.subdistrict || match.taluka || "";
          const sdCode = String(match.subdistrictCode || "");
          const vName = match.villageName || match.village || (match.level === "village" ? match.name : "");
          const vCode = String(match.villageCode || (match.level === "village" ? match.code : ""));

          if (sName) {
            setSelectedState(sCode || sName);
            setSelectedStateName(sName);
          }
          if (dName) {
            setSelectedDistrict(dCode || dName);
            setSelectedDistrictName(dName);
            setSelectedCity(dName);
          }
          if (sdName) {
            setSelectedSubdistrict(sdCode || sdName);
            setSelectedSubdistrictName(sdName);
          }
          if (vName) {
            setSelectedVillage(vCode || vName);
            setSelectedVillageName(vName);
          }

          if (vName || match.level === "village") setTargetScope("village");
          else if (sdName || match.level === "subdistrict") setTargetScope("subdistrict");
          else if (dName || match.level === "district") setTargetScope("district");
          else setTargetScope("state");

          setQuickSuccess(
            `Auto-filled: ${[vName, sdName, dName, sName].filter(Boolean).join(", ")}`
          );
          setStateError("");
          setDistrictError("");
          setSubdistrictError("");
          setVillageError("");
        } else {
          setQuickError(`No matching locations found for "${q}"`);
        }
      }
    } catch (err) {
      setQuickError(err.message || "Failed to auto-fill location");
    } finally {
      setQuickLoading(false);
    }
  };

  const bannerImageBoxRef = useRef(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [rawImageForCrop, setRawImageForCrop] = useState(null);

  useEffect(() => {
    return () => {
      if (rawImageForCrop && rawImageForCrop.startsWith("blob:")) {
        URL.revokeObjectURL(rawImageForCrop);
      }
    };
  }, [rawImageForCrop]);

  const handleImageFileChange = (file) => {
    if (!file.type.startsWith("image/")) {
      setImageError("Only image files are allowed.");
      setImages([]);
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setImageError(
        `Image exceeds ${MAX_SIZE_MB} MB limit. Your file is ${(file.size / (1024 * 1024)).toFixed(1)} MB.`
      );
      setImages([]);
      return;
    }

    if (rawImageForCrop && rawImageForCrop.startsWith("blob:")) {
      URL.revokeObjectURL(rawImageForCrop);
    }
    const objectUrl = URL.createObjectURL(file);
    setRawImageForCrop(objectUrl);
    setCropModalOpen(true);
  };

  const handleCroppedImageComplete = (file, previewUrl) => {
    const img = new Image();

    img.onload = () => {
      if (img.width <= img.height) {
        setImageError(
          "Image must be landscape (width > height). Please upload a horizontal/rectangular image."
        );
        setImages([]);
        URL.revokeObjectURL(previewUrl);
      } else if (img.width < 1200 || img.height < 400) {
        setImageError(
          `Image resolution is too low (current: ${img.width}×${img.height}px). Recommended minimum is 1920×600px for sharp display.`
        );
        setImages([]);
        URL.revokeObjectURL(previewUrl);
      } else {
        if (images[0]?.preview) {
          URL.revokeObjectURL(images[0].preview);
        }
        setImages([
          {
            file,
            preview: previewUrl,
            width: img.width,
            height: img.height,
          },
        ]);
        setImageError("");
      }
    };

    img.onerror = () => {
      setImageError("Could not read image. Please try a different file.");
      setImages([]);
      URL.revokeObjectURL(previewUrl);
    };

    img.src = previewUrl;
  };

  const handleImageRemove = () => {
    if (images[0]?.preview) URL.revokeObjectURL(images[0].preview);
    setImages([]);
    setImageError("Please upload a banner image.");
  };

  const handleSubmit = () => {
    let hasError = false;

    if (targetScope === "state") {
      if (!selectedStateName) {
        setStateError("Please select a state for state-wide banner");
        hasError = true;
      } else {
        setStateError("");
      }
      setDistrictError("");
      setSubdistrictError("");
      setVillageError("");
    } else if (targetScope === "district") {
      if (!selectedStateName) {
        setStateError("Please select a state");
        hasError = true;
      } else {
        setStateError("");
      }
      if (!selectedDistrictName) {
        setDistrictError("Please select a district / city");
        hasError = true;
      } else {
        setDistrictError("");
      }
      setSubdistrictError("");
      setVillageError("");
    } else if (targetScope === "subdistrict") {
      if (!selectedStateName) {
        setStateError("Please select a state");
        hasError = true;
      } else {
        setStateError("");
      }
      if (!selectedDistrictName) {
        setDistrictError("Please select a district");
        hasError = true;
      } else {
        setDistrictError("");
      }
      if (!selectedSubdistrictName) {
        setSubdistrictError("Please select a sub-district / taluka");
        hasError = true;
      } else {
        setSubdistrictError("");
      }
      setVillageError("");
    } else if (targetScope === "village") {
      if (!selectedStateName) {
        setStateError("Please select a state");
        hasError = true;
      } else {
        setStateError("");
      }
      if (!selectedDistrictName) {
        setDistrictError("Please select a district");
        hasError = true;
      } else {
        setDistrictError("");
      }
      if (!selectedSubdistrictName) {
        setSubdistrictError("Please select a sub-district / taluka");
        hasError = true;
      } else {
        setSubdistrictError("");
      }
      if (!selectedVillageName) {
        setVillageError("Please select a village / town");
        hasError = true;
      } else {
        setVillageError("");
      }
    } else {
      // Pan-India: no location required
      setStateError("");
      setDistrictError("");
      setSubdistrictError("");
      setVillageError("");
    }

    if (!pageLocation) {
      setPageLocationError("Enter proper page location selection");
      hasError = true;
    } else {
      setPageLocationError("");
    }

    const isHome = pageLocation?.toLowerCase() === "home";

    if (isHome) {
      const err = validateTitle(title);
      if (err) {
        setTitleError(err);
        hasError = true;
      } else {
        setTitleError("");
      }

      const subErr = validateSubtitle(subtitle);
      if (subErr) {
        setSubtitleError(subErr);
        hasError = true;
      } else {
        setSubtitleError("");
      }

      // Validate custom CTA buttons if added
      let hasBtnError = false;
      const currentBtnErrors = [];
      buttons.forEach((btn, idx) => {
        const err = {};
        const t = (btn.text || "").trim();
        const l = (btn.link || "").trim();
        if (!t) {
          err.textError = "Button text is required";
          hasBtnError = true;
        }
        if (!l) {
          err.linkError = "Target link is compulsory";
          hasBtnError = true;
        }
        currentBtnErrors[idx] = err;
      });
      setButtonErrors(currentBtnErrors);
      if (hasBtnError) hasError = true;
    } else {
      setTitleError("");
      setSubtitleError("");
      setButtonErrors([]);
    }

    const loc = pageLocation?.toLowerCase();

    if (loc === "category" || loc === "subcategory") {
      if (!selectedCategory) {
        setCategoryError("Enter proper category selection");
        hasError = true;
      } else {
        setCategoryError("");
      }
    }

    if (loc === "subcategory") {
      if (!selectedSubcategory) {
        setSubcategoryError("Enter proper subcategory selection");
        hasError = true;
      } else {
        setSubcategoryError("");
      }
    }

    if (images.length === 0) {
      bannerImageBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      setImageError("Enter proper banner image");
      hasError = true;
    } else if (imageError) {
      hasError = true;
    }

    if (hasError) return;

    const formData = new FormData();
    const isPanIndia = targetScope === "all-india";
    const effectiveState = isPanIndia ? "All India" : selectedStateName;
    const effectiveCity = isPanIndia
      ? "All India"
      : targetScope === "state"
      ? "All Cities"
      : (selectedDistrictName || selectedCity);

    formData.append("targetLevel", targetScope);
    formData.append("targetScope", targetScope);
    formData.append("isAllIndia", isPanIndia);
    formData.append("state", effectiveState);
    formData.append("stateLgdCode", isPanIndia ? "" : selectedState);
    formData.append("stateCode", isPanIndia ? "" : selectedState);
    formData.append(
      "district",
      isPanIndia || targetScope === "state" ? "" : selectedDistrictName
    );
    formData.append(
      "districtLgdCode",
      isPanIndia || targetScope === "state" ? "" : selectedDistrict
    );
    formData.append(
      "districtCode",
      isPanIndia || targetScope === "state" ? "" : selectedDistrict
    );
    formData.append("city", effectiveCity);
    formData.append(
      "subdistrict",
      targetScope === "subdistrict" || targetScope === "village"
        ? selectedSubdistrictName
        : ""
    );
    formData.append(
      "subdistrictLgdCode",
      targetScope === "subdistrict" || targetScope === "village"
        ? selectedSubdistrict
        : ""
    );
    formData.append(
      "subdistrictCode",
      targetScope === "subdistrict" || targetScope === "village"
        ? selectedSubdistrict
        : ""
    );
    formData.append(
      "taluka",
      targetScope === "subdistrict" || targetScope === "village"
        ? selectedSubdistrictName
        : ""
    );
    formData.append(
      "village",
      targetScope === "village" ? selectedVillageName : ""
    );
    formData.append(
      "villageLgdCode",
      targetScope === "village" ? selectedVillage : ""
    );
    formData.append(
      "villageCode",
      targetScope === "village" ? selectedVillage : ""
    );
    formData.append("pincode", pincode);
    formData.append("page", pageLocation.toLowerCase());
    formData.append("image", images[0].file);
    formData.append("title", isHome && title && title.trim() ? title.trim() : "");
    formData.append("subtitle", isHome && subtitle && subtitle.trim() ? subtitle.trim() : "");
    formData.append("buttons", isHome ? JSON.stringify(buttons) : JSON.stringify([]));

    if (isHome && title && title.trim()) formData.append("bannerTitle", title.trim());
    if (loc === "category" || loc === "subcategory") formData.append("categoryId", selectedCategory);
    if (loc === "subcategory" && selectedSubcategory) formData.append("subcategoryId", selectedSubcategory);

    dispatch(addBanner(formData));
  };

  const isInitialLoading = statesLoading || pageDataLoading;

  return (
    <div className="p-6 bg-white min-h-screen font-sans w-full">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
        >
          <ArrowLeft size={17} />
        </button>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">
          Add Banner
        </h1>
      </div>

      <hr className="mb-8" />

      {isInitialLoading ? (
        <div className="mt-20">
          <LoaderSpinner />
        </div>
      ) : (
        <div className="max-w-5xl">
          {error && (
            <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div role="status" className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Banner added successfully! Redirecting...
            </div>
          )}
          {/* Target Geographic Scope Selector */}
          <div className="mb-8 p-5 bg-slate-50 rounded-2xl border border-slate-200/80">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Geographic Scope (4-Tier Location Targeting)
              </label>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Official 4-Tier LGD System
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* 1. Pan-India */}
              <button
                type="button"
                onClick={() => {
                  setTargetScope("all-india");
                  setStateError("");
                  setDistrictError("");
                  setSubdistrictError("");
                  setVillageError("");
                }}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  targetScope === "all-india"
                    ? "bg-emerald-50 border-[#E8431A] text-emerald-950 ring-2 ring-emerald-500/15 font-semibold"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100/70"
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    targetScope === "all-india"
                      ? "bg-[#E8431A] text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Globe size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold">Pan-India</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Universal across India
                  </div>
                </div>
              </button>

              {/* 2. State-Wide */}
              <button
                type="button"
                onClick={() => {
                  setTargetScope("state");
                  setDistrictError("");
                  setSubdistrictError("");
                  setVillageError("");
                }}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  targetScope === "state"
                    ? "bg-emerald-50 border-[#E8431A] text-emerald-950 ring-2 ring-emerald-500/15 font-semibold"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100/70"
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    targetScope === "state"
                      ? "bg-[#E8431A] text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <MapPin size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold">State-Wide</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Entire Indian State
                  </div>
                </div>
              </button>

              {/* 3. District / City */}
              <button
                type="button"
                onClick={() => {
                  setTargetScope("district");
                  setSubdistrictError("");
                  setVillageError("");
                }}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  targetScope === "district"
                    ? "bg-emerald-50 border-[#E8431A] text-emerald-950 ring-2 ring-emerald-500/15 font-semibold"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100/70"
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    targetScope === "district"
                      ? "bg-[#E8431A] text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Building2 size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold">District / City</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Specific district/city
                  </div>
                </div>
              </button>

              {/* 4. Sub-district / Taluka */}
              <button
                type="button"
                onClick={() => {
                  setTargetScope("subdistrict");
                  setVillageError("");
                }}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  targetScope === "subdistrict"
                    ? "bg-emerald-50 border-[#E8431A] text-emerald-950 ring-2 ring-emerald-500/15 font-semibold"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100/70"
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    targetScope === "subdistrict"
                      ? "bg-[#E8431A] text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Landmark size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold">Taluka / Tehsil</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Specific sub-district
                  </div>
                </div>
              </button>

              {/* 5. Village / Town */}
              <button
                type="button"
                onClick={() => {
                  setTargetScope("village");
                }}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  targetScope === "village"
                    ? "bg-emerald-50 border-[#E8431A] text-emerald-950 ring-2 ring-emerald-500/15 font-semibold"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100/70"
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    targetScope === "village"
                      ? "bg-[#E8431A] text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Home size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold">Village / Town</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Hyper-local village/ward
                  </div>
                </div>
              </button>
            </div>

            {/* Quick Fast Search / PIN Auto-Fill Bar */}
            {targetScope !== "all-india" && (
              <div className="mt-4 pt-4 border-t border-slate-200/80">
                <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                  <div className="relative flex-1">
                    <Search
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={quickQuery}
                      onChange={(e) => {
                        setQuickQuery(e.target.value);
                        if (quickError) setQuickError("");
                        if (quickSuccess) setQuickSuccess("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleQuickAutoFill();
                        }
                      }}
                      placeholder="Quick Auto-fill: Type 6-digit PIN (e.g. 442703) or Village name (e.g. Mosam)..."
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-[#E8431A] focus:ring-1 focus:ring-orange-200 font-medium"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickAutoFill}
                    disabled={quickLoading || !quickQuery.trim()}
                    className="px-4 py-2 bg-[#E8431A] hover:bg-[#D03B15] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
                  >
                    {quickLoading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Sparkles size={14} />
                    )}
                    <span>Auto-fill Location</span>
                  </button>
                </div>

                {quickSuccess && (
                  <div className="mt-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2 flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    <span>{quickSuccess}</span>
                  </div>
                )}
                {quickError && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {quickError}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 4-Tier Location Selectors Grid */}
          {targetScope !== "all-india" && (
            <div className="p-5 bg-slate-50/60 rounded-2xl border border-slate-200/80 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. State / UT */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <MapPin size={13} className="text-[#E8431A]" />
                    <span>1. State / UT</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <SearchableSelect
                    options={stateOptions}
                    value={selectedState}
                    initialLabel={selectedStateName}
                    onChange={handleStateSelect}
                    placeholder="Type or select State..."
                    searchPlaceholder="Search Indian States..."
                    loading={statesLoading}
                    className={stateError ? "border-red-500 rounded-xl" : ""}
                  />
                  {stateError && (
                    <p className="text-red-500 text-[11px] mt-0.5">{stateError}</p>
                  )}
                </div>

                {/* 2. District / City */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <Building2 size={13} className="text-[#E8431A]" />
                    <span>2. District / City</span>
                    {targetScope !== "state" && <span className="text-red-500">*</span>}
                  </label>
                  <SearchableSelect
                    options={districtOptions}
                    value={selectedDistrict}
                    initialLabel={selectedDistrictName}
                    onChange={handleDistrictSelect}
                    disabled={!selectedState}
                    disabledPlaceholder="Select State first"
                    placeholder="Select District/City..."
                    searchPlaceholder="Search districts in state..."
                    loading={citiesLoading}
                    className={districtError ? "border-red-500 rounded-xl" : ""}
                  />
                  {districtError && (
                    <p className="text-red-500 text-[11px] mt-0.5">{districtError}</p>
                  )}
                </div>

                {/* 3. Sub-district / Taluka */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <Landmark size={13} className="text-[#E8431A]" />
                    <span>3. Taluka / Tehsil</span>
                    {(targetScope === "subdistrict" || targetScope === "village") && (
                      <span className="text-red-500">*</span>
                    )}
                  </label>
                  <SearchableSelect
                    options={subdistrictOptions}
                    value={selectedSubdistrict}
                    initialLabel={selectedSubdistrictName}
                    onChange={handleSubdistrictSelect}
                    disabled={!selectedDistrict}
                    disabledPlaceholder="Select District first"
                    placeholder="Select Taluka..."
                    searchPlaceholder="Search talukas in district..."
                    loading={subdistrictsLoading}
                    className={subdistrictError ? "border-red-500 rounded-xl" : ""}
                  />
                  {subdistrictError && (
                    <p className="text-red-500 text-[11px] mt-0.5">{subdistrictError}</p>
                  )}
                </div>

                {/* 4. Village / Town */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <Home size={13} className="text-[#E8431A]" />
                    <span>4. Village / Town</span>
                    {targetScope === "village" && <span className="text-red-500">*</span>}
                  </label>
                  <SearchableSelect
                    options={villageOptions}
                    value={selectedVillage}
                    initialLabel={selectedVillageName}
                    onChange={handleVillageSelect}
                    onSearch={(term) => {
                      if (selectedSubdistrict || selectedSubdistrictName) {
                        dispatch(
                          fetchVillages({
                            subdistrict: selectedSubdistrict || selectedSubdistrictName,
                            search: term,
                            limit: 1000,
                          })
                        );
                      }
                    }}
                    disabled={!selectedSubdistrict}
                    disabledPlaceholder="Select Taluka first"
                    placeholder="Select Village/Town..."
                    searchPlaceholder="Search village/town in taluka..."
                    loading={villagesLoading}
                    className={villageError ? "border-red-500 rounded-xl" : ""}
                  />
                  {villageError && (
                    <p className="text-red-500 text-[11px] mt-0.5">{villageError}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Page Location Selector */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
            {/* Page Location */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                Page Location <span className="text-red-500">*</span>
              </label>
              <select
                className={`h-11 px-4 border rounded-xl bg-gray-50 outline-none cursor-pointer transition-colors text-xs font-medium ${
                  pageLocationError ? "border-red-500 focus:border-red-500" : "border-gray-200 focus:border-[#E8431A]"
                }`}
                value={pageLocation}
                onChange={(e) => {
                  setPageLocation(e.target.value);
                  setPageLocationError("");
                  setSelectedCategory("");
                  setSelectedSubcategory("");
                  setTitle("");
                  if (images[0]?.preview) URL.revokeObjectURL(images[0].preview);
                  setImages([]);
                  setCategoryError("");
                  setSubcategoryError("");
                  setImageError("");
                }}
              >
                <option value="">Select Page Location</option>
                {pageLocations.map((p) => (
                  <option key={p} value={p}>{p.toUpperCase()}</option>
                ))}
              </select>
              {pageLocationError && <p className="text-red-500 text-xs mt-1">{pageLocationError}</p>}
            </div>
          </div>

          {/* Conditional Target Area based on Page Location */}
          {pageLocation && (
            <div className="p-8 border-2 border-green-100 rounded-2xl bg-green-50/30 mb-10 shadow-sm transition-all">
              <div className="flex items-center gap-2 mb-8">
                <span className="bg-[#E8431A] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase">
                  Target: {pageLocation}
                </span>
              </div>

              {/* HOME PAGE ONLY: Title & Subtitle Grid */}
              {pageLocation.toLowerCase() === "home" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  {/* Title Field */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Banner Title{" "}
                      <span className="text-gray-400 font-normal normal-case">
                        (Optional)
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. India's No. 1 Local Search Engine"
                      value={title}
                      maxLength={80}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTitle(val);
                        if (titleError) setTitleError(validateTitle(val));
                      }}
                      onBlur={(e) => setTitleError(validateTitle(e.target.value))}
                      className={`h-12 px-4 border rounded-lg bg-white outline-none transition-colors ${
                        titleError
                          ? "border-red-500 focus:border-red-500"
                          : "border-gray-300 focus:border-[#E8431A]"
                      }`}
                    />
                    <div className="flex justify-between items-center mt-1">
                      {titleError ? (
                        <p className="text-red-500 text-xs">{titleError}</p>
                      ) : (
                        <span className="text-[11px] text-gray-400 font-normal">
                          Headline displayed prominently over banner
                        </span>
                      )}
                      <span className="text-[11px] text-gray-400 font-medium">
                        {title.length}/80
                      </span>
                    </div>
                  </div>

                  {/* Subtitle Field */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Banner Subtitle{" "}
                      <span className="text-gray-400 font-normal normal-case">
                        (Optional)
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Find the Best Services & Businesses Near You"
                      value={subtitle}
                      maxLength={120}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSubtitle(val);
                        if (subtitleError) setSubtitleError(validateSubtitle(val));
                      }}
                      onBlur={(e) =>
                        setSubtitleError(validateSubtitle(e.target.value))
                      }
                      className={`h-12 px-4 border rounded-lg bg-white outline-none transition-colors ${
                        subtitleError
                          ? "border-red-500 focus:border-red-500"
                          : "border-gray-300 focus:border-[#E8431A]"
                      }`}
                    />
                    <div className="flex justify-between items-center mt-1">
                      {subtitleError ? (
                        <p className="text-red-500 text-xs">{subtitleError}</p>
                      ) : (
                        <span className="text-[11px] text-gray-400 font-normal">
                          Secondary tagline text below the headline
                        </span>
                      )}
                      <span className="text-[11px] text-gray-400 font-medium">
                        {subtitle.length}/120
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* CATEGORY & SUBCATEGORY ONLY: Category & Subcategory Selection */}
              {(pageLocation.toLowerCase() === "category" ||
                pageLocation.toLowerCase() === "subcategory") && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  {/* Category Dropdown */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Select Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      className={`h-12 px-4 border rounded-lg bg-white text-gray-900 text-sm outline-none cursor-pointer transition-colors ${
                        categoryError
                          ? "border-red-500 focus:border-red-500"
                          : "border-gray-300 focus:border-[#E8431A]"
                      }`}
                      value={selectedCategory}
                      onChange={(e) => {
                        setSelectedCategory(e.target.value);
                        setSelectedSubcategory("");
                        setCategoryError("");
                      }}
                    >
                      <option value="" className="text-gray-500 bg-white">Select Category</option>
                      {categories.map((c) => {
                        const val = c._id || c.id || c.value;
                        const name = c.name || c.label || "Unnamed Category";
                        return (
                          <option key={val} value={val} className="text-gray-900 bg-white">
                            {name}
                          </option>
                        );
                      })}
                    </select>
                    {categoryError && (
                      <p className="text-red-500 text-xs mt-1">{categoryError}</p>
                    )}
                  </div>

                  {/* Subcategory Dropdown */}
                  {pageLocation.toLowerCase() === "subcategory" && (
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                        Select Subcategory <span className="text-red-500">*</span>
                      </label>
                      <select
                        className={`h-12 px-4 border rounded-lg bg-white text-gray-900 text-sm outline-none cursor-pointer disabled:bg-gray-100 disabled:text-gray-400 transition-colors ${
                          subcategoryError
                            ? "border-red-500 focus:border-red-500"
                            : "border-gray-300 focus:border-[#E8431A]"
                        }`}
                        value={selectedSubcategory}
                        onChange={(e) => {
                          setSelectedSubcategory(e.target.value);
                          setSubcategoryError("");
                        }}
                        disabled={!selectedCategory}
                      >
                        <option value="" className="text-gray-500 bg-white">
                          {selectedCategory
                            ? "Select Subcategory"
                            : "Please select category first"}
                        </option>
                        {subcategories.map((sc) => {
                          const val = sc.value || sc._id || sc.id;
                          const name = sc.label || sc.name || sc.subCategoryName || "Unnamed Subcategory";
                          return (
                            <option key={val} value={val} className="text-gray-900 bg-white">
                              {name}
                            </option>
                          );
                        })}
                      </select>
                      {subcategoryError && (
                        <p className="text-red-500 text-xs mt-1">
                          {subcategoryError}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Banner Image Upload (Required for all types) */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Banner Image <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-gray-400 mb-2">
                  Recommended size: 1920×600px | Max: {MAX_SIZE_MB}MB | Format:
                  JPG, PNG, WebP (Landscape only)
                </p>

                <div ref={bannerImageBoxRef} className="flex flex-wrap gap-4 items-center">
                  <ImageUploadBox
                    preview={images[0]?.preview || null}
                    onChange={handleImageFileChange}
                    onRemove={handleImageRemove}
                  />

                  {images[0] && (
                    <div className="text-xs text-gray-600 bg-white p-3 rounded-lg border border-gray-200">
                      <p className="font-semibold text-gray-800">
                        {images[0].file.name}
                      </p>
                      <p className="text-gray-400">
                        {(images[0].file.size / (1024 * 1024)).toFixed(2)} MB &bull;{" "}
                        {images[0].width}×{images[0].height}px
                      </p>
                      <span className="inline-block mt-1 text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded">
                        Landscape Verified
                      </span>
                    </div>
                  )}
                </div>

                {imageError && (
                  <p className="text-red-500 text-xs mt-1 font-medium">
                    {imageError}
                  </p>
                )}
              </div>

              {/* HOME PAGE ONLY: Custom CTA Action Buttons Builder */}
              {pageLocation.toLowerCase() === "home" && (
                <BannerButtonBuilder
                  buttons={buttons}
                  setButtons={setButtons}
                  buttonErrors={buttonErrors}
                />
              )}
            </div>
          )}

          {/* Live Interactive Banner Preview (Rendered AFTER the form) */}
          {pageLocation && (
            <BannerLivePreview
              image={images[0]?.preview || null}
              pageLocation={pageLocation || "home"}
              title={title}
              subtitle={subtitle}
              buttons={buttons}
              categoryName={currentCategoryObj?.name || ""}
              subcategoryName={
                currentSubcategoryObj?.name ||
                currentSubcategoryObj?.subCategoryName ||
                ""
              }
              targetScope={targetScope}
              stateName={selectedStateName}
              cityName={selectedDistrictName || selectedCity}
              subdistrictName={selectedSubdistrictName}
              villageName={selectedVillageName}
            />
          )}

          {/* Submit Button */}
          <div className="flex justify-end gap-4 mt-8">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitLoading}
              className="px-8 py-2.5 bg-[#E8431A] text-white rounded-lg text-sm font-bold hover:bg-[#D03B15] disabled:opacity-50 transition-colors cursor-pointer shadow-sm"
            >
              {submitLoading ? "Submitting..." : "Save Banner"}
            </button>
          </div>
        </div>
      )}
      <BannerCropModal
        isOpen={cropModalOpen}
        imageSrc={rawImageForCrop}
        onClose={() => {
          setCropModalOpen(false);
          if (rawImageForCrop && rawImageForCrop.startsWith("blob:")) {
            URL.revokeObjectURL(rawImageForCrop);
          }
          setRawImageForCrop(null);
        }}
        onCropComplete={handleCroppedImageComplete}
      />
    </div>
  );
};

export default AddBannerManagement;
