import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Download } from "lucide-react";
import { toast } from "react-toastify";
import { jsPDF } from "jspdf";
import logoImg from "../../assets/ltsicon.png";
import {
  fetchRevenueById,
  clearDetails,
} from "../../redux/slice/revenue/detailsSlice";
import LoaderSpinner from "../../components/common/LoaderSpinner";

// Number to Words Converter Utility
const numberToWords = (num) => {
  if (!num || isNaN(num)) return "Zero";
  const a = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const inWords = (n) => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + a[n % 10] : "");
    if (n < 1000) return a[Math.floor(n / 100)] + " Hundred" + (n % 100 !== 0 ? " " + inWords(n % 100) : "");
    if (n < 100000) return inWords(Math.floor(n / 1000)) + " Thousand" + (n % 1000 !== 0 ? " " + inWords(n % 1000) : "");
    if (n < 10000000) return inWords(Math.floor(n / 100000)) + " Lakh" + (n % 100000 !== 0 ? " " + inWords(n % 100000) : "");
    return inWords(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 !== 0 ? " " + inWords(n % 10000000) : "");
  };

  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);

  let words = inWords(integerPart);
  if (decimalPart > 0) {
    words += " and " + inWords(decimalPart) + " Paise";
  }
  return words;
};

const loadImage = (src) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
};

const RevenueDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [downloading, setDownloading] = useState(false);

  // Redux state se data fetch karna
  const {
    data: details,
    loading,
    error,
  } = useSelector((state) => state.revenueDetails);

  useEffect(() => {
    if (id) {
      dispatch(fetchRevenueById(id));
    }
    // Cleanup when component unmounts
    return () => dispatch(clearDetails());
  }, [dispatch, id]);

  // Selected Duration & Amount Calculation Logic
  const selectedDuration = useMemo(() => {
    if (!details?.plan?.durations || details.plan.durations.length === 0) {
      return null;
    }
    // 1. Match duration by calculating total amount against details.amount
    if (details.amount) {
      const matchByAmount = details.plan.durations.find((d) => {
        const gstPct = d.gst ?? 18;
        const total = Math.round(d.price + (d.price * gstPct) / 100);
        return total === details.amount;
      });
      if (matchByAmount) return matchByAmount;
    }

    // 2. Match duration by start & expiry dates difference (in days)
    if (details.startDate && details.expiryDate) {
      const start = new Date(details.startDate);
      const expiry = new Date(details.expiryDate);
      const diffDays = Math.round((expiry - start) / (1000 * 60 * 60 * 24));
      const matchByDays = details.plan.durations.find(
        (d) => Math.abs(d.duration - diffDays) <= 2
      );
      if (matchByDays) return matchByDays;
    }

    // 3. Fallback to first duration
    return details.plan.durations[0];
  }, [details]);

  const planPrice =
    details?.planSnapshot?.price ??
    selectedDuration?.price ??
    details?.plan?.durations?.[0]?.price ??
    details?.planCharges ??
    details?.amount ??
    0;
  const gstRate = details?.planSnapshot?.gst ?? selectedDuration?.gst ?? 18;
  const gstAmount = (planPrice * gstRate) / 100;

  // Display Total Amount Paid using details.totalAmount or details.amount, or fallback to price + GST rounded
  const totalAmountPaid =
    details?.totalAmount ??
    (details?.amount != null ? details.amount : Math.round(planPrice + gstAmount));

  // Date Formatting Utility
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDownloadInvoice = async () => {
    if (!isPaid) {
      toast.error("Invoice is only available for successful (paid) payments.");
      return;
    }

    const paymentId = details?.paymentId || details?._id || id;
    if (!paymentId) {
      toast.error("Payment ID not found.");
      return;
    }

    setDownloading(true);
    try {
      const doc = new jsPDF();

      const toEnglishOnly = (val, fallback = "") => {
        const cleaned = String(val || "")
          .replace(/[^\x20-\x7E]/g, " ")
          .replace(/\(\s*\)/g, "")
          .replace(/\s*[/|]\s*$/g, "")
          .replace(/^\s*[/|]\s*/g, "")
          .replace(/\s{2,}/g, " ")
          .trim();
        return cleaned || fallback;
      };

      const rawPlanName =
        details?.planSnapshot?.title ||
        (details?.plan?.subCategory ? `${details.plan.subCategory} Plan` : "");
      const planName = toEnglishOnly(rawPlanName, "Subscription Plan");
      const vendorName = toEnglishOnly(details?.vendor?.name, "N/A");
      const companyName = toEnglishOnly(details?.vendor?.companyName, "N/A");
      const vendorPhone = details?.vendor?.phone || "N/A";
      const vendorEmail = details?.vendor?.email || "N/A";
      const rawAddress = details?.vendor?.addressInfo
        ? `${details.vendor.addressInfo.city || ""}, ${details.vendor.addressInfo.state || ""}`
        : "N/A";
      const vendorAddress = toEnglishOnly(rawAddress, "N/A");

      const formattedPurchaseDate = formatDate(details?.purchaseDate);
      const paymentStatusStr = (details?.paymentStatus || "PAID").toUpperCase();

      // ================= 1. HEADER SECTION =================
      doc.setDrawColor(210, 215, 220);
      doc.setLineWidth(0.4);
      doc.rect(14, 12, 182, 32);

      // Left Side Info
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(232, 67, 26);
      doc.text("Local Trade Street", 18, 21);

      doc.setFontSize(8.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);
      doc.text("Admin Panel", 18, 27);

      // Right Side Logo (aspect-ratio preserved)
      try {
        const loadedLogo = await loadImage(logoImg);
        if (loadedLogo) {
          const maxW = 36;
          const maxH = 24;
          const ratio = Math.min(maxW / loadedLogo.width, maxH / loadedLogo.height);
          const drawW = loadedLogo.width * ratio;
          const drawH = loadedLogo.height * ratio;
          const logoX = 192 - drawW;
          const logoY = 12 + (32 - drawH) / 2;
          doc.addImage(loadedLogo, "PNG", logoX, logoY, drawW, drawH);
        }
      } catch (err) {
        console.warn("Logo failed to render in PDF:", err);
      }

      // ================= 2. INVOICE TITLE =================
      doc.setFillColor(241, 242, 244); // #F1F2F4
      doc.rect(14, 48, 182, 9, "FD");

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(29, 33, 68); // #1D2144
      doc.text("TAX INVOICE", 105, 54, { align: "center" });

      // ================= 3. BILLING & INVOICE DETAILS (2-COLUMN) =================
      const infoY = 62;
      const colW = 89;
      const rightX = 107;
      const invoiceNo = `INV-${String(paymentId).slice(-6).toUpperCase()}`;

      const leftLines = [
        { text: String(vendorName), bold: true },
        { text: `Company: ${companyName}` },
        { text: `Mobile: ${vendorPhone}` },
        { text: `Email: ${vendorEmail}` },
        { text: `City/State: ${vendorAddress || "N/A"}` },
      ];

      const rightLines = [
        { text: `Invoice No: ${invoiceNo}`, bold: true },
        { text: `Transaction ID: ${paymentId}` },
        ...(details?.utr ? [{ text: `Bank UTR / Ref: ${details.utr}` }] : []),
        { text: `Payment Date: ${formattedPurchaseDate}` },
        { text: `Status: ${paymentStatusStr}`, color: [22, 163, 74], bold: true },
        { text: `Method: ${details.paymentMethod || "Online (Razorpay)"}` },
      ];

      doc.setFontSize(8);
      const wrapBlock = (lines, maxWidth) => {
        const out = [];
        lines.forEach((item) => {
          const wrapped = doc.splitTextToSize(item.text, maxWidth);
          wrapped.forEach((w, idx) => {
            out.push({ text: w, bold: idx === 0 && item.bold, color: item.color });
          });
        });
        return out;
      };

      const leftWrapped = wrapBlock(leftLines, colW - 8);
      const rightWrapped = wrapBlock(rightLines, colW - 8);
      const lineH = 4.6;
      const infoBoxH = Math.max(40, Math.max(leftWrapped.length, rightWrapped.length) * lineH + 14);

      // Left Box: Billed To
      doc.setDrawColor(200, 205, 210);
      doc.rect(14, infoY, colW, infoBoxH);
      doc.setFillColor(248, 249, 250);
      doc.rect(14, infoY, colW, 8, "FD");
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(29, 33, 68);
      doc.text("BILLED TO", 18, infoY + 5.5);

      doc.setFontSize(8);
      leftWrapped.forEach((item, idx) => {
        doc.setFont("helvetica", item.bold ? "bold" : "normal");
        doc.setTextColor(...(item.color || (item.bold ? [40, 40, 40] : [80, 80, 80])));
        doc.text(item.text, 18, infoY + 13 + idx * lineH);
      });

      // Right Box: Invoice Details
      doc.setDrawColor(200, 205, 210);
      doc.rect(rightX, infoY, colW, infoBoxH);
      doc.setFillColor(248, 249, 250);
      doc.rect(rightX, infoY, colW, 8, "FD");
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(29, 33, 68);
      doc.text("INVOICE DETAILS", rightX + 4, infoY + 5.5);

      doc.setFontSize(8);
      rightWrapped.forEach((item, idx) => {
        doc.setFont("helvetica", item.bold ? "bold" : "normal");
        doc.setTextColor(...(item.color || (item.bold ? [40, 40, 40] : [80, 80, 80])));
        doc.text(item.text, rightX + 4, infoY + 13 + idx * lineH);
      });

      // ================= 4. EXCEL-STYLE TABLE =================
      const tblY = infoY + infoBoxH + 7;
      const colX = [14, 26, 112, 142, 166, 196]; // Column X boundaries

      // Header Row
      doc.setFillColor(29, 33, 68); // #1D2144
      doc.rect(14, tblY, 182, 10, "F");

      doc.setFontSize(8.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(255, 255, 255);
      doc.text("Sr", (colX[0] + colX[1]) / 2, tblY + 6.5, { align: "center" });
      doc.text("Package / Plan", colX[1] + 4, tblY + 6.5);
      doc.text("Price (INR)", colX[3] - 4, tblY + 6.5, { align: "right" });
      doc.text("GST", colX[4] - 4, tblY + 6.5, { align: "right" });
      doc.text("Total (INR)", colX[5] - 4, tblY + 6.5, { align: "right" });

      // Data Row 1
      const rowY = tblY + 10;
      doc.setFontSize(8.5);
      doc.setFont("helvetica", "normal");
      const planLines = doc.splitTextToSize(`${planName} (Service Provider Subscription)`, colX[2] - colX[1] - 8);
      const rowH = Math.max(14, planLines.length * 4.5 + 8);
      const textMidY = rowY + rowH / 2 + 1.5;

      doc.setTextColor(60, 60, 60);
      doc.text("1", (colX[0] + colX[1]) / 2, textMidY, { align: "center" });
      doc.text(planLines, colX[1] + 4, rowY + 6.5);
      doc.text(`${planPrice.toFixed(2)}`, colX[3] - 4, textMidY, { align: "right" });
      doc.text(`${gstRate}%`, colX[4] - 4, textMidY, { align: "right" });
      doc.text(`${Number(totalAmountPaid).toFixed(2)}`, colX[5] - 4, textMidY, { align: "right" });

      // Draw Full Excel Grid Borders
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.3);

      doc.rect(14, tblY, 182, 10 + rowH);
      doc.line(14, tblY + 10, 196, tblY + 10);
      colX.forEach((x) => {
        doc.line(x, tblY, x, tblY + 10 + rowH);
      });

      // ================= 5. AMOUNT IN WORDS & TOTALS SECTION =================
      const secY = tblY + 10 + rowH + 8;

      // Left: Amount in Words Box
      const wordsBoxW = 90;
      const amountWordsText = `Indian Rupees ${numberToWords(totalAmountPaid)} Only`;
      doc.setFontSize(8.5);
      const splitWords = doc.splitTextToSize(amountWordsText, wordsBoxW - 8);
      const summaryH = Math.max(32, splitWords.length * 4.5 + 16);

      doc.setDrawColor(200, 205, 210);
      doc.rect(14, secY, wordsBoxW, summaryH);
      doc.setFillColor(248, 249, 250);
      doc.rect(14, secY, wordsBoxW, 8, "FD");

      doc.setFontSize(8.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(29, 33, 68);
      doc.text("AMOUNT IN WORDS", 18, secY + 5.5);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(70, 70, 70);
      doc.text(splitWords, 18, secY + 14);

      // Right: Totals Box
      const totX = 107;
      const totW = 89;

      doc.setFillColor(248, 249, 250);
      doc.rect(totX, secY, totW, summaryH, "FD");

      doc.setFontSize(8.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);

      doc.text("Subtotal (Plan Charges):", totX + 4, secY + 9);
      doc.text(`INR ${planPrice.toFixed(2)}`, totX + totW - 4, secY + 9, { align: "right" });

      doc.text(`GST Amount (${gstRate}%):`, totX + 4, secY + 16);
      doc.text(`INR ${gstAmount.toFixed(2)}`, totX + totW - 4, secY + 16, { align: "right" });

      doc.setDrawColor(210, 210, 210);
      doc.line(totX, secY + 21, totX + totW, secY + 21);

      doc.setFontSize(9.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(232, 67, 26);
      doc.text("Net Total Amount Paid:", totX + 4, secY + 28);
      doc.text(`INR ${Number(totalAmountPaid).toFixed(2)}`, totX + totW - 4, secY + 28, { align: "right" });

      // ================= 6. FOOTER =================
      doc.setDrawColor(220, 220, 220);
      doc.line(14, 268, 196, 268);

      doc.setFontSize(8.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(130, 130, 130);
      doc.text("Thank you for your business with Local Trade Street.", 105, 274, { align: "center" });
      doc.text("This is an electronically generated tax invoice and does not require a signature.", 105, 279, { align: "center" });

      // Download trigger
      doc.save(`Invoice-${details?._id || paymentId}.pdf`);

      toast.success("Download started successfully!");
    } catch (error) {
      console.error("Invoice download error:", error);
      toast.error("Failed to download invoice. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  // Status color logic & paid check
  const isPaid =
    String(details?.paymentStatus || "").toLowerCase() === "paid" ||
    String(details?.status || "").toLowerCase() === "successful" ||
    String(details?.status || "").toLowerCase() === "paid";
  const isPending =
    String(details?.paymentStatus || "").toLowerCase() === "pending" ||
    String(details?.status || "").toLowerCase() === "pending";
  const statusColor = isPaid
    ? "text-[#34C759]"
    : isPending
    ? "text-amber-500"
    : "text-[#FF3B30]";

  return (
    <div className="p-6 bg-white min-h-screen font-sans flex flex-col">
      {/* Header - Fixed (Load ho ya na ho, ye hamesha dikhega) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 cursor-pointer rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#E8431A] transition-all flex-shrink-0"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-2xl font-bold text-[#353535]">Payment Details</h1>
        </div>

        {/* Download Invoice Button - Only rendered for Paid / Successful payments */}
        {details && isPaid && (
          <button
            type="button"
            onClick={handleDownloadInvoice}
            disabled={downloading}
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#34C759] hover:bg-[#2db24f] active:scale-[0.98] rounded-xl shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer w-full sm:w-auto"
          >
            {downloading ? (
              <>
                <span className="inline-block animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></span>
                <span>Downloading...</span>
              </>
            ) : (
              <>
                <Download size={16} />
                <span>Download Invoice</span>
              </>
            )}
          </button>
        )}
      </div>

      <hr className="border border-gray-100 mb-4" />

      {/* Content Area */}
      <div className="relative flex-grow flex flex-col">
        {loading ? (
          /* Loader exact center mein display hoga content area ke */
          <div className="absolute inset-0 flex flex-col justify-center items-center py-20">
            <LoaderSpinner />
          </div>
        ) : error ? (
          <div className="p-10 text-center bg-red-50 rounded-2xl border border-red-100 space-y-3">
            <p className="text-red-600 font-semibold text-sm">{error}</p>
            {id && (
              <button
                type="button"
                onClick={() => dispatch(fetchRevenueById(id))}
                className="px-4 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Retry
              </button>
            )}
          </div>
        ) : details ? (
          /* Main Details Card */
          <div className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm w-full">
            {/* Payment Status */}
            <div className="flex justify-between items-center mb-2 pb-6 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-700">
                Payment Status
              </span>
              <span
                className={`text-sm font-semibold uppercase ${statusColor}`}
              >
                {details.paymentStatus}
              </span>
            </div>

            {/* General Info */}
            <div className="space-y-3 mb-8 pt-4">
              <h2 className="text-lg font-semibold text-[#353535] mb-4">
                General Info
              </h2>

              <DetailRow label="Name" value={details.vendor?.name || details.vendor?.companyName || "N/A"} />
              <DetailRow label="Mobile Number" value={details.vendor?.phone || "N/A"} />
              <DetailRow
                label="Transaction ID"
                value={details.paymentId || details.orderId || details.paymentLinkId || "N/A"}
              />
              <DetailRow
                label="Bank UTR / Ref"
                value={
                  <span
                    className={`font-mono text-xs font-semibold px-2.5 py-1 rounded-md border tracking-tight inline-flex items-center gap-1 ${
                      details.utr
                        ? "text-emerald-800 bg-emerald-50 border-emerald-200"
                        : "text-slate-500 bg-slate-50 border-slate-200"
                    }`}
                  >
                    <span className={details.utr ? "font-bold text-emerald-700" : "font-bold text-slate-600"}>
                      UTR:
                    </span>
                    <span>{details.utr ? String(details.utr).replace(/^UTR:?\s*/i, "") : "N/A"}</span>
                  </span>
                }
              />
              <DetailRow
                label="Payment Date"
                value={formatDate(details.purchaseDate)}
              />
              <DetailRow label="Payment Method" value={details.paymentMethod || "Online (Razorpay)"} />
            </div>

            {/* General Billing Details */}
            <div className="space-y-3 mb-8 pt-6 border-t border-gray-100">
              <h2 className="text-lg font-semibold text-[#353535] mb-3">
                General Billing Details
              </h2>

              <DetailRow
                label="Plan Details"
                value={
                  details.planSnapshot?.title ||
                  (details.plan?.subCategory ? `${details.plan.subCategory} Plan` : "N/A")
                }
              />
              <DetailRow
                label="Plan Charges"
                value={`₹${planPrice.toLocaleString("en-IN")}`}
              />
              <DetailRow
                label={`GST (${gstRate}%)`}
                value={`₹${gstAmount.toFixed(2)}`}
              />
            </div>

            {/* Total Amount Paid */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-100">
              <span className="text-base font-bold text-[#353535]">
                Total Amount Paid
              </span>
              <span className={`text-xl font-bold ${statusColor}`}>
                ₹{Number(totalAmountPaid).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 text-gray-400">
            No details found for this ID.
          </div>
        )}
      </div>
    </div>
  );
};

// Reusable component
const DetailRow = ({ label, value }) => (
  <div className="flex justify-between items-center">
    <span className="text-sm text-gray-500 font-medium">{label}</span>
    <span className="text-sm text-[#353535] font-semibold">
      {value || "N/A"}
    </span>
  </div>
);

export default RevenueDetails;
