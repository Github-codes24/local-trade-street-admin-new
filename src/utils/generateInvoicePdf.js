import { jsPDF } from "jspdf";
import logoImg from "../assets/LOGO (jpg) (1).png";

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

const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Generates and downloads official E-Talash Tax Invoice PDF for an admin revenue record
 * @param {Object} item - Revenue details or list record
 */
export const generateAdminInvoicePdf = async (item) => {
  if (!item) {
    throw new Error("No payment details provided for invoice generation.");
  }

  const rawItem = item.rawItem || item;
  const paymentId =
    rawItem.paymentId ||
    rawItem.transactionId ||
    item.transactionId ||
    item.id ||
    rawItem._id ||
    "N/A";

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
    rawItem.planSnapshot?.title ||
    rawItem.planTitle ||
    item.plan ||
    (rawItem.plan?.subCategory ? `${rawItem.plan.subCategory} Plan` : "");
  const planName = toEnglishOnly(rawPlanName, "Service Provider Subscription Plan");

  const vendorObj = rawItem.vendor || {};
  const vendorName = toEnglishOnly(vendorObj.name || rawItem.clientName || item.clientName, "Service Provider");
  const companyName = toEnglishOnly(vendorObj.companyName, "N/A");
  const vendorPhone = vendorObj.phone || vendorObj.mobileNumber || "N/A";
  const vendorEmail = vendorObj.email || "N/A";

  let vendorAddress = "N/A";
  if (vendorObj.address) {
    if (typeof vendorObj.address === "string") {
      vendorAddress = vendorObj.address;
    } else {
      vendorAddress = [
        vendorObj.address.addressLine,
        vendorObj.address.street,
        vendorObj.address.city,
        vendorObj.address.state,
        vendorObj.address.pinCode,
      ].filter(Boolean).join(", ");
    }
  } else if (vendorObj.addressInfo) {
    vendorAddress = `${vendorObj.addressInfo.city || ""}, ${vendorObj.addressInfo.state || ""}`;
  }
  vendorAddress = toEnglishOnly(vendorAddress, "N/A");

  const purchaseDateVal =
    rawItem.purchaseDate ||
    rawItem.dates?.purchase ||
    rawItem.createdAt ||
    new Date();
  const formattedPurchaseDate = formatDate(purchaseDateVal);

  // Financial calculations
  const gstRate = Number(
    rawItem.planSnapshot?.gst ??
    rawItem.gstRate ??
    18
  );

  const totalAmountPaid = Number(
    rawItem.totalAmount ??
    rawItem.amount ??
    item.rawAmount ??
    (typeof item.amount === "string" ? parseFloat(item.amount.replace(/[^0-9.]/g, "")) : item.amount) ??
    0
  );

  let planPrice = Number(
    rawItem.planSnapshot?.price ??
    rawItem.planCharges ??
    0
  );

  if (!planPrice && totalAmountPaid > 0) {
    planPrice = Number((totalAmountPaid / (1 + gstRate / 100)).toFixed(2));
  }
  const gstAmount = Number((totalAmountPaid - planPrice).toFixed(2));

  const doc = new jsPDF();

  // ================= 1. HEADER BOX =================
  doc.setDrawColor(210, 215, 220);
  doc.setLineWidth(0.4);
  doc.rect(14, 12, 182, 32);

  // Left Side Platform Branding
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(22, 163, 74); // #16A34A (Brand Green)
  doc.text("eTalash", 18, 21);

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  doc.text("Nagpur, Maharashtra", 18, 27);
  doc.text("Email: support@e-talash.com", 18, 32.5);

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
  const invoiceNo = `INV-${String(paymentId).replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase()}`;
  const utrVal = rawItem.utr || rawItem.payment?.utr || null;
  const payMethod = rawItem.paymentMethod || rawItem.method || "Online (Razorpay)";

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
    ...(utrVal ? [{ text: `Bank UTR / Ref: ${utrVal}` }] : []),
    { text: `Payment Date: ${formattedPurchaseDate}` },
    { text: "Status: SUCCESSFUL (PAID)", color: [22, 163, 74], bold: true },
    { text: `Method: ${payMethod}` },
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

  // ================= 4. TABLE SECTION =================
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

  // Data Row (wrapped plan name so it never overlaps Price)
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

  // Borders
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
  doc.setTextColor(22, 163, 74); // #16A34A
  doc.text("Net Total Amount Paid:", totX + 4, secY + 28);
  doc.text(`INR ${Number(totalAmountPaid).toFixed(2)}`, totX + totW - 4, secY + 28, { align: "right" });

  // ================= 6. FOOTER =================
  doc.setDrawColor(220, 220, 220);
  doc.line(14, 268, 196, 268);

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(130, 130, 130);
  doc.text("Thank you for your business with eTalash.", 105, 274, { align: "center" });
  doc.text("This is an electronically generated tax invoice and does not require a signature.", 105, 279, { align: "center" });

  // Save PDF
  doc.save(`Invoice-${invoiceNo}.pdf`);
  return true;
};
