/**
 * Generate a unique EHC card number in format: EHC-YYYY-XXXXXX
 */
const generateCardNumber = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000); // 6-digit random
  return `EHC-${year}-${random}`;
};

module.exports = generateCardNumber;
