const crypto = require("crypto");
const QRCode = require("qrcode");

// Generate a unique registration code
const generateUniqueCode = () => {
  return crypto.randomBytes(6).toString("hex").toUpperCase();
};

// Generate QR code as data URL
const generateQRCode = async (data) => {
  try {
    const qrCode = await QRCode.toDataURL(data);
    return qrCode;
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw error;
  }
};

module.exports = {
  generateUniqueCode,
  generateQRCode
};
