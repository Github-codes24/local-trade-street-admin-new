import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronDown } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";

const EditCity = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const cityData = location.state || {};

  const states = ["Maharashtra", "West Bengal", "Bihar", "Jharkhand", "Delhi"];

  const formik = useFormik({
    initialValues: {
      stateValue: cityData.state || "Maharashtra",
      city: cityData.city || "",
      pin: cityData.pin || "",
    },

    validationSchema: Yup.object({
      city: Yup.string()
        .required("City is required")
        .min(2, "City must be at least 2 characters"),

      pin: Yup.string()
        .matches(/^[0-9]{6}$/, "PIN must be 6 digits")
        .required("PIN Code is required"),
    }),

    onSubmit: () => {
      // No location update endpoint exists in either source project.
    },
  });

  return (
    <div className="bg-[#F3F4F6] -m-6 p-6 h-[calc(100vh-64px)] flex">
      <div className="bg-white p-6 rounded shadow-sm flex flex-col w-full">

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="border rounded-full p-1 cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>

          <h1 className="text-xl font-semibold">Edit City</h1>
        </div>

        <hr className="mb-6 border-gray-200" />

        <div
          role="alert"
          className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          Editing existing city records is currently unavailable because no backend update endpoint exists in either source project. You can review the record below or add/delete records from Location Management.
        </div>

        {/* Form */}
        <form onSubmit={formik.handleSubmit} className="flex-1 flex flex-col">
          <div className="grid grid-cols-2 gap-6">

            {/* State */}
            <div>
              <label className="text text-gray-900 mb-2 block">State</label>

              <div className="relative">
                <select
                  name="stateValue"
                  value={formik.values.stateValue}
                  onChange={formik.handleChange}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm appearance-none focus:ring-2 focus:ring-orange-200 bg-[#F7F8F9]"
                >
                  {states.map((state, i) => (
                    <option key={i} value={state}>
                      {state}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  className="absolute right-3 top-3 text-gray-500 pointer-events-none"
                />
              </div>
            </div>

            {/* City */}
            <div>
              <label className="text text-gray-900 mb-2 block">City</label>

              <input
                type="text"
                name="city"
                value={formik.values.city}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-200 bg-[#F7F8F9]"
              />

              {formik.touched.city && formik.errors.city && (
                <p className="text-red-500 text-xs mt-1">{formik.errors.city}</p>
              )}
            </div>

            {/* PIN Code */}
            <div>
              <label className="text text-gray-900 mb-2 block">PIN Code</label>

              <input
                type="text"
                name="pin"
                value={formik.values.pin}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-200 bg-[#F7F8F9]"
              />

              {formik.touched.pin && formik.errors.pin && (
                <p className="text-red-500 text-xs mt-1">{formik.errors.pin}</p>
              )}
            </div>

          </div>

          {/* Buttons */}
          <div className="flex justify-center gap-4 mt-auto pt-10">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-10 py-1 border border-gray-400 rounded-lg"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled
              title="Location update endpoint is not available"
              className="px-10 py-1 text-white rounded-lg bg-gray-400 cursor-not-allowed"
            >
              Update Unavailable
            </button>
          </div>

        </form>
        
      </div>
    </div>
  );
};

export default EditCity;