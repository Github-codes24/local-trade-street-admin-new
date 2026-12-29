import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Compass, CheckCircle2, MapPin } from "lucide-react";
import {
  createLocation,
  resetLocationState,
} from "../../redux/slice/location/locationSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import LgdLocationSelector from "../../components/common/LgdLocationSelector";
import LocationPickerModal from "../../components/common/LocationPickerModal";
import { lookupPincodeApi } from "../../services/indiaPincodeService";

const AddCity = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cityData = location.state || {};

  const { loading: saveLoading, isSuccess, error: saveError } = useSelector(
    (state) => state.getalllocation || {}
  );

  const [stateValue, setStateValue] = useState(
    cityData.state?.name || cityData.state || ""
  );
  const [city, setCity] = useState(cityData.city?.name || cityData.city || "");
  const [pin, setPin] = useState(cityData.pinCode || cityData.pin || "");
  const [lgdLoc, setLgdLoc] = useState({
    state: cityData.state || "",
    stateCode: cityData.stateLgdCode || "",
    district: cityData.district || cityData.city || "",
    districtCode: cityData.districtLgdCode || "",
    subdistrict: cityData.subdistrict || "",
    subdistrictCode: cityData.subdistrictLgdCode || "",
    village: cityData.village || "",
    villageCode: cityData.villageLgdCode || "",
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pinResolving, setPinResolving] = useState(false);
  const [pinError, setPinError] = useState("");

  // Handle PIN code lookup via official LGD PIN resolver (no Post Office API)
  const handlePinChange = async (newPin) => {
    setPin(newPin);
    setPinError("");
    const cleanPin = newPin.trim();
    if (/^\d{6}$/.test(cleanPin)) {
      setPinResolving(true);
      try {
        const res = await lookupPincodeApi(cleanPin);
        if (res) {
          if (res.state) {
            setStateValue(res.state);
            setLgdLoc((prev) => ({
              ...prev,
              state: res.state,
              stateCode: res.stateCode || prev.stateCode,
              district: res.district || prev.district,
              districtCode: res.districtCode || prev.districtCode,
              subdistrict: res.subdistrict || prev.subdistrict,
              subdistrictCode: res.subdistrictCode || prev.subdistrictCode,
              village: (res.villages && res.villages[0]?.name) || prev.village,
              villageCode: (res.villages && (res.villages[0]?.villageCode || res.villages[0]?.code)) || prev.villageCode,
            }));
          }
          if (res.district) {
            setCity(res.district);
          }
        }
      } catch {
        setPinError("Could not auto-resolve PIN. Please select from directory.");
      } finally {
        setPinResolving(false);
      }
    }
  };

  useEffect(() => {
    return () => {
      dispatch(resetLocationState());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isSuccess) {
      dispatch(resetLocationState());
      navigate(-1);
    }
  }, [isSuccess, navigate, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (saveLoading || !stateValue || !city || !pin) return;

    dispatch(
      createLocation({
        state: stateValue,
        city,
        pinCode: pin,
        stateLgdCode: lgdLoc.stateCode || "",
        district: lgdLoc.district || city,
        districtLgdCode: lgdLoc.districtCode || "",
        subdistrict: lgdLoc.subdistrict || "",
        subdistrictCode: lgdLoc.subdistrictCode || "",
        village: lgdLoc.village || "",
        villageCode: lgdLoc.villageCode || "",
      })
    );
  };

  const handleModalLocationPicked = (loc) => {
    if (!loc) return;
    setStateValue(loc.state || "");
    setCity(loc.city || loc.district || "");
    if (loc.pincode) setPin(loc.pincode);
    setLgdLoc({
      state: loc.state || "",
      stateCode: loc.stateCode || "",
      district: loc.district || loc.city || "",
      districtCode: loc.districtCode || "",
      subdistrict: loc.subdistrict || "",
      subdistrictCode: loc.subdistrictCode || "",
      village: loc.village || "",
      villageCode: loc.villageCode || "",
    });
  };

  return (
    <div className="bg-[#F3F4F6] p-6 -m-6 min-h-screen font-sans">
      <div className="p-8 bg-white rounded-lg shadow-sm min-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] hover:border-orange-300 transition-all shadow-sm flex-shrink-0"
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 leading-tight">
                Add Location (Official LGD)
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Register administrative directory location for Pan-India coverage
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#E8431A] hover:bg-[#D03B15] text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <Compass size={15} />
            Open Location Finder
          </button>
        </div>
        <hr className="mb-6 border-gray-200" />

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
          <div className="flex-1 space-y-6">
            {saveError && (
              <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {saveError}
              </div>
            )}
            {/* Quick PIN Code Input */}
            <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <MapPin size={16} className="text-emerald-600" />
                  Quick Auto-Fill via 6-Digit PIN Code
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Enter 6 digits to automatically populate State, District, and Taluka
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => handlePinChange(e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g. 440001"
                  className="w-36 h-10 px-3 bg-white border border-emerald-300 rounded-lg text-sm font-semibold tracking-wider text-slate-800 outline-none focus:ring-2 focus:ring-orange-200 shadow-xs"
                />
                {pinResolving && (
                  <span className="text-xs text-emerald-700 animate-pulse font-medium">
                    Resolving...
                  </span>
                )}
              </div>
            </div>
            {pinError && (
              <p className="text-xs text-amber-600 font-medium px-1">{pinError}</p>
            )}

            {/* Official 4-Tier LGD Directory Selector */}
            <div className="p-6 bg-slate-50/70 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-[#EA740C] text-[16px] font-bold">
                    Official Administrative Hierarchy (LGD)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    State / UT ➔ District ➔ Sub-district (Taluka) ➔ Village / Town
                  </p>
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  Government of India Directory
                </span>
              </div>

              <LgdLocationSelector
                value={{
                  state: stateValue,
                  stateCode: lgdLoc.stateCode,
                  district: city || lgdLoc.district,
                  districtCode: lgdLoc.districtCode,
                  subdistrict: lgdLoc.subdistrict,
                  subdistrictCode: lgdLoc.subdistrictCode,
                  village: lgdLoc.village,
                  villageCode: lgdLoc.villageCode,
                }}
                onChange={(loc) => {
                  setStateValue(loc.state || "");
                  setCity(loc.district || loc.city || "");
                  setLgdLoc({
                    state: loc.state || "",
                    stateCode: loc.stateCode || "",
                    district: loc.district || "",
                    districtCode: loc.districtCode || "",
                    subdistrict: loc.subdistrict || "",
                    subdistrictCode: loc.subdistrictCode || "",
                    village: loc.village || "",
                    villageCode: loc.villageCode || "",
                  });
                }}
              />
            </div>

            {/* Confirmation summary */}
            {(stateValue || city) && (
              <div className="p-4 bg-white rounded-xl border border-emerald-200 flex items-center justify-between text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>
                    Selected: <strong>{lgdLoc.village ? `${lgdLoc.village}, ` : ""}{lgdLoc.subdistrict ? `${lgdLoc.subdistrict}, ` : ""}{city ? `${city}, ` : ""}{stateValue}</strong>
                    {pin ? ` - PIN: ${pin}` : ""}
                  </span>
                </div>
                {lgdLoc.districtCode && (
                  <span className="text-[11px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                    LGD: {lgdLoc.districtCode}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-6 mt-12 pb-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-40 py-2.5 border border-gray-800 rounded-lg font-bold hover:bg-gray-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveLoading || !stateValue || !city || !pin}
              className="flex cursor-pointer items-center gap-2 bg-[#E8431A] hover:bg-[#D03B15] text-white text-sm font-semibold px-6 py-2.5 rounded-lg shadow-sm transition-all disabled:opacity-50"
            >
              {saveLoading ? "Saving..." : "Save Location"}
            </button>
          </div>
        </form>
      </div>

      {/* Location Picker Modal */}
      <LocationPickerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleModalLocationPicked}
        currentLocation={{
          state: stateValue,
          city: city,
          nearestArea: lgdLoc.village || lgdLoc.subdistrict,
        }}
      />
    </div>
  );
};

export default AddCity;
