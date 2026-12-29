const EmailRequirementSourceField = ({ value, onChange, onBlur, error, touched }) => (
  <div>
    <label
      htmlFor="email-requirement-source"
      className="mb-1.5 block text-sm font-semibold text-slate-600"
    >
      Email requirement source <span className="text-red-500">*</span>
    </label>
    <select
      id="email-requirement-source"
      name="emailRequirementSource"
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className={`w-full rounded-lg border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 outline-none focus:bg-white focus:ring-2 ${
        touched && error
          ? "border-red-400 focus:border-red-400 focus:ring-red-50"
          : "border-slate-200 focus:border-[#E8431A] focus:ring-orange-50"
      }`}
    >
      <option value="">Select source system</option>
      <option value="e-talash">E-Talash (email optional)</option>
      <option value="local-trade-street">Local Trade Street (email required)</option>
    </select>
    <p className="mt-1 text-xs text-slate-500">
      Used for validation only; the source selection is not sent to the API.
    </p>
    {touched && error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

export default EmailRequirementSourceField;
