// PromptPay payload generation helper (EMVCo Standard)
// References: https://github.com/dtinth/promptpay-qr

function crc16(data) {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    let x = ((crc >> 8) ^ data.charCodeAt(i)) & 0xff;
    x ^= x >> 4;
    crc = ((crc << 8) ^ (x << 12) ^ (x << 5) ^ x) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Generates PromptPay QR Code payload
 * @param {string} target - Mobile phone number (e.g. "0812345678") or National ID / Tax ID (e.g. "0994000123456")
 * @param {number} amount - Amount to be paid (optional)
 * @returns {string} EMVCo QR Code payload
 */
export function generatePromptPayPayload(target, amount) {
  // Clean target
  const sanitized = target.replace(/[-]/g, '');
  
  let targetType = '';
  let formattedTarget = '';
  
  if (sanitized.length === 13) {
    // Tax ID / National ID
    targetType = '02';
    formattedTarget = sanitized;
  } else {
    // Mobile Phone
    targetType = '01';
    // Format mobile to: 0066 + 9-digit phone number (without leading 0)
    let mobile = sanitized;
    if (mobile.startsWith('0')) {
      mobile = mobile.substring(1);
    }
    formattedTarget = '0066' + mobile;
  }
  
  // Format target info field (ID 29)
  // ID 00: Application ID (A000000677010111)
  // ID 01/02: Target value (mobile or tax id)
  const appID = '0016A000000677010111';
  const targetInfoVal = `${appID}${targetType}${String(formattedTarget.length).padStart(2, '0')}${formattedTarget}`;
  const merchantInfo = `29${String(targetInfoVal.length).padStart(2, '0')}${targetInfoVal}`;
  
  // Country Code (ID 58) = "TH"
  const countryCode = '5802TH';
  
  // Currency Code (ID 53) = "764" (THB)
  const currencyCode = '5303764';
  
  // Payload parts
  // ID 00: Version (01)
  // ID 01: QR Type (12 for dynamic/amount, 11 for static)
  const hasAmount = amount !== undefined && amount !== null && amount > 0;
  const qrType = hasAmount ? '12' : '11';
  const header = `0002010102${qrType}`;
  
  let payload = `${header}${merchantInfo}${countryCode}${currencyCode}`;
  
  if (hasAmount) {
    // Format amount to 2 decimal places
    const amountStr = Number(amount).toFixed(2);
    payload += `54${String(amountStr.length).padStart(2, '0')}${amountStr}`;
  }
  
  // Checksum ID (ID 63)
  payload += '6304';
  
  // Append calculated CRC16
  payload += crc16(payload);
  
  return payload;
}
