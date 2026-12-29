import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import {
  Phone,
  Share2,
  Save,
  Headphones,
  Smartphone,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Linkedin,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import {
  getSiteSettings,
  updateSiteSettings,
} from "../../services/siteSettingsService";

const INITIAL_FORM = {
  contact: { phone: "", whatsapp: "", email: "", address: "" },
  socialLinks: {
    facebook: "",
    instagram: "",
    twitter: "",
    youtube: "",
    pinterest: "",
    linkedin: "",
    whatsapp: "",
  },
  appLinks: { customerAppUrl: "", vendorPanelUrl: "" },
  support: { supportEmail: "", supportPhone: "", workingHours: "" },
};

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const isValidPhone = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
};

export default function SiteSettings() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(INITIAL_FORM);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await getSiteSettings();
      if (res?.success && res?.data) {
        const d = res.data;
        setForm({
          contact: { ...INITIAL_FORM.contact, ...d.contact },
          socialLinks: { ...INITIAL_FORM.socialLinks, ...d.socialLinks },
          appLinks: { ...INITIAL_FORM.appLinks, ...d.appLinks },
          support: { ...INITIAL_FORM.support, ...d.support },
        });
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to load site settings";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateField = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
    const errorKey = `${section}.${field}`;
    setErrors((prev) => {
      if (!prev[errorKey] && !prev.contact) return prev;
      const next = { ...prev };
      delete next[errorKey];
      if (section === "contact") delete next.contact;
      return next;
    });
    if (saveError) setSaveError("");
  };

  const validateForm = () => {
    const nextErrors = {};

    const phone = form.contact.phone.trim();
    const email = form.contact.email.trim();
    const address = form.contact.address.trim();

    if (!phone && !email && !address) {
      nextErrors.contact =
        "Provide at least one contact detail (phone, email, or address).";
    }

    if (phone && !isValidPhone(phone)) {
      nextErrors["contact.phone"] = "Enter a valid phone number (7–15 digits).";
    }

    if (email && !EMAIL_REGEX.test(email)) {
      nextErrors["contact.email"] = "Enter a valid contact email address.";
    }

    const supportEmail = form.support.supportEmail.trim();
    if (supportEmail && !EMAIL_REGEX.test(supportEmail)) {
      nextErrors["support.supportEmail"] =
        "Enter a valid support email address.";
    }

    const supportPhone = form.support.supportPhone.trim();
    if (supportPhone && !isValidPhone(supportPhone)) {
      nextErrors["support.supportPhone"] =
        "Enter a valid support phone number (7–15 digits).";
    }

    Object.entries(form.socialLinks).forEach(([key, rawVal]) => {
      const val = String(rawVal || "").trim();
      if (val && !isValidHttpUrl(val)) {
        nextErrors[`socialLinks.${key}`] =
          "Enter a valid URL starting with http:// or https://.";
      }
    });

    Object.entries(form.appLinks).forEach(([key, rawVal]) => {
      const val = String(rawVal || "").trim();
      if (val && !isValidHttpUrl(val)) {
        nextErrors[`appLinks.${key}`] =
          "Enter a valid URL starting with http:// or https://.";
      }
    });

    return nextErrors;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error("Please fix the highlighted validation errors.");
      return;
    }

    try {
      setSaving(true);
      setSaveError("");
      const res = await updateSiteSettings(form);
      if (res?.success) {
        toast.success("Site settings saved successfully!");
      } else {
        const message = res?.message || "Failed to save settings";
        setSaveError(message);
        toast.error(message);
      }
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to save settings";
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-sm text-gray-500">Loading settings...</div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Site Settings</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage Contact Us, Social Links, App URLs, and Support details across Website & Vendor Panel. Leave optional fields blank to hide them on UI.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSettings}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer disabled:opacity-50"
        >
          <RotateCcw size={14} />
          Refresh
        </button>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex flex-wrap items-center justify-between gap-3"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={loadSettings}
            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {saveError}
        </div>
      )}

      <form onSubmit={handleSave} noValidate className="space-y-6">
        {/* Contact Us Section */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Phone size={18} className="text-[#E8431A]" />
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              Contact Us{" "}
              <span className="text-[11px] font-semibold text-emerald-700 normal-case ml-1.5">
                (Website Footer & Contact Page)
              </span>
            </h2>
          </div>
          {errors.contact && (
            <p className="text-xs font-medium text-red-600">{errors.contact}</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Call / WhatsApp
              </label>
              <input
                type="text"
                value={form.contact.phone}
                onChange={(e) => {
                  updateField("contact", "phone", e.target.value);
                  updateField("contact", "whatsapp", e.target.value);
                }}
                placeholder="+91 70307 72573"
                className={`w-full h-10 px-3 rounded-xl border text-sm outline-none focus:border-[#E8431A] ${
                  errors["contact.phone"] ? "border-red-500" : "border-gray-200"
                }`}
              />
              {errors["contact.phone"] && (
                <p className="text-xs text-red-600 mt-1">
                  {errors["contact.phone"]}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Email Us
              </label>
              <input
                type="email"
                value={form.contact.email}
                onChange={(e) => updateField("contact", "email", e.target.value)}
                placeholder="support@localtradestreet.com"
                className={`w-full h-10 px-3 rounded-xl border text-sm outline-none focus:border-[#E8431A] ${
                  errors["contact.email"] ? "border-red-500" : "border-gray-200"
                }`}
              />
              {errors["contact.email"] && (
                <p className="text-xs text-red-600 mt-1">
                  {errors["contact.email"]}
                </p>
              )}
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Location / Visit Us
              </label>
              <textarea
                rows={3}
                value={form.contact.address}
                onChange={(e) =>
                  updateField("contact", "address", e.target.value)
                }
                placeholder="Manish Nagar, Nagpur, Maharashtra 440015"
                className="w-full p-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#E8431A] resize-y"
              />
            </div>
          </div>
        </div>

        {/* Social Links Section */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Share2 size={18} className="text-[#E8431A]" />
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              Follow Us (Social Links){" "}
              <span className="text-[11px] font-semibold text-emerald-700 normal-case ml-1.5">
                (Website Footer)
              </span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.keys(form.socialLinks).map((key) => {
              const errKey = `socialLinks.${key}`;
              return (
                <div key={key}>
                  <label className="block text-xs font-bold text-gray-700 mb-1 capitalize">
                    {key}
                  </label>
                  <input
                    type="url"
                    value={form.socialLinks[key]}
                    onChange={(e) =>
                      updateField("socialLinks", key, e.target.value)
                    }
                    placeholder={`https://${key}.com/...`}
                    className={`w-full h-10 px-3 rounded-xl border text-sm outline-none focus:border-[#E8431A] ${
                      errors[errKey] ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {errors[errKey] && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors[errKey]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* App Links Section (PDF Row 262) */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Smartphone size={18} className="text-[#E8431A]" />
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              App Download Links{" "}
              <span className="text-[11px] font-semibold text-emerald-700 normal-case ml-1.5">
                (Customer App & Vendor Panel URLs)
              </span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Customer App URL
              </label>
              <input
                type="url"
                value={form.appLinks.customerAppUrl}
                onChange={(e) =>
                  updateField("appLinks", "customerAppUrl", e.target.value)
                }
                placeholder="https://play.google.com/store/apps/..."
                className={`w-full h-10 px-3 rounded-xl border text-sm outline-none focus:border-[#E8431A] ${
                  errors["appLinks.customerAppUrl"]
                    ? "border-red-500"
                    : "border-gray-200"
                }`}
              />
              {errors["appLinks.customerAppUrl"] && (
                <p className="text-xs text-red-600 mt-1">
                  {errors["appLinks.customerAppUrl"]}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Vendor Panel URL
              </label>
              <input
                type="url"
                value={form.appLinks.vendorPanelUrl}
                onChange={(e) =>
                  updateField("appLinks", "vendorPanelUrl", e.target.value)
                }
                placeholder="https://vendor.localtradestreet.com"
                className={`w-full h-10 px-3 rounded-xl border text-sm outline-none focus:border-[#E8431A] ${
                  errors["appLinks.vendorPanelUrl"]
                    ? "border-red-500"
                    : "border-gray-200"
                }`}
              />
              {errors["appLinks.vendorPanelUrl"] && (
                <p className="text-xs text-red-600 mt-1">
                  {errors["appLinks.vendorPanelUrl"]}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Support Info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Headphones size={18} className="text-[#E8431A]" />
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              Support Details{" "}
              <span className="text-[11px] font-semibold text-emerald-700 normal-case ml-1.5">
                (Vendor Panel & Support)
              </span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Support Email
              </label>
              <input
                type="email"
                value={form.support.supportEmail}
                onChange={(e) =>
                  updateField("support", "supportEmail", e.target.value)
                }
                placeholder="support@localtradestreet.com"
                className={`w-full h-10 px-3 rounded-xl border text-sm outline-none focus:border-[#E8431A] ${
                  errors["support.supportEmail"]
                    ? "border-red-500"
                    : "border-gray-200"
                }`}
              />
              {errors["support.supportEmail"] && (
                <p className="text-xs text-red-600 mt-1">
                  {errors["support.supportEmail"]}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Support Phone
              </label>
              <input
                type="text"
                value={form.support.supportPhone}
                onChange={(e) =>
                  updateField("support", "supportPhone", e.target.value)
                }
                placeholder="+91 70307 72573"
                className={`w-full h-10 px-3 rounded-xl border text-sm outline-none focus:border-[#E8431A] ${
                  errors["support.supportPhone"]
                    ? "border-red-500"
                    : "border-gray-200"
                }`}
              />
              {errors["support.supportPhone"] && (
                <p className="text-xs text-red-600 mt-1">
                  {errors["support.supportPhone"]}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Working Hours
              </label>
              <input
                type="text"
                value={form.support.workingHours}
                onChange={(e) =>
                  updateField("support", "workingHours", e.target.value)
                }
                placeholder="Mon - Sat, 9:00 AM - 7:00 PM"
                className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#E8431A]"
              />
            </div>
          </div>
        </div>

        {/* Live Footer Preview */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-5 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-700 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Live Footer Preview (Empty fields are hidden automatically)
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {(form.contact.phone ||
              form.contact.whatsapp ||
              form.contact.email ||
              form.contact.address) && (
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold uppercase tracking-wider border-b border-emerald-500 pb-1 inline-block">
                  Contact Us
                </h3>
                {form.contact.phone && (
                  <p className="text-slate-200">
                    <span className="text-slate-400 block text-[10px]">
                      CALL / WHATSAPP
                    </span>
                    {form.contact.phone}
                  </p>
                )}
                {form.contact.email && (
                  <p className="text-slate-200">
                    <span className="text-slate-400 block text-[10px]">
                      EMAIL US
                    </span>
                    {form.contact.email}
                  </p>
                )}
                {form.contact.address && (
                  <p className="text-slate-200">
                    <span className="text-slate-400 block text-[10px]">
                      LOCATION / VISIT US
                    </span>
                    {form.contact.address}
                  </p>
                )}
              </div>
            )}

            {Object.values(form.socialLinks).some((v) => v && v.trim()) && (
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold uppercase tracking-wider border-b border-emerald-500 pb-1 inline-block">
                  Follow Us
                </h3>
                <p className="text-slate-400 text-xs">
                  Stay connected with Local Trade Street across our social
                  networks:
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {Object.entries(form.socialLinks)
                    .filter(([, url]) => url && isValidHttpUrl(url.trim()))
                    .map(([name, url]) => {
                      const styles = {
                        facebook: "bg-[#1877F2] text-white",
                        instagram:
                          "bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white",
                        twitter: "bg-black text-white",
                        youtube: "bg-[#FF0000] text-white",
                        pinterest: "bg-[#E60023] text-white",
                        linkedin: "bg-[#0A66C2] text-white",
                        whatsapp: "bg-[#25D366] text-white",
                      };
                      const icons = {
                        facebook: <Facebook size={16} />,
                        instagram: <Instagram size={16} />,
                        twitter: <Twitter size={16} />,
                        youtube: <Youtube size={16} />,
                        pinterest: (
                          <svg
                            className="w-4 h-4 fill-current"
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 01.069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
                          </svg>
                        ),
                        linkedin: <Linkedin size={16} />,
                        whatsapp: <MessageCircle size={16} />,
                      };
                      return (
                        <a
                          key={name}
                          href={url.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={name}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-sm hover:scale-105 transition-transform ${
                            styles[name] || "bg-slate-700 text-white"
                          }`}
                        >
                          {icons[name] || name[0].toUpperCase()}
                        </a>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            <Save size={16} />
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
