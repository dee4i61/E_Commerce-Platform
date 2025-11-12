const axios = require('axios');

/**
 * Send SMS via Fast2SMS
 * @param {string} message - The text message to send
 * @param {string} number - Recipient mobile number (must be string)
 * @param {string} templateId - DLT-approved template ID
 * @param {string} scheduleTime - Optional, ISO datetime string to schedule SMS
 * @param {number} flash - Optional, 0 for normal SMS, 1 for flash SMS
 */
async function sendSMS(message, number, templateId, scheduleTime = null, flash = 0) {
  const apiKey = process.env.FAST2SMS_API_KEY;     // Your API key
  const senderId = process.env.FAST2SMS_SENDER_ID; // Approved sender ID
  const entityId = process.env.FAST2SMS_ENTITY_ID; // DLT Entity ID

  if (!apiKey || !senderId || !entityId) {
    throw new Error(
      "FAST2SMS_API_KEY, FAST2SMS_SENDER_ID, and FAST2SMS_ENTITY_ID must be set in environment variables."
    );
  }

  const payload = {
    route: "dlt_manual",
    sender_id: senderId,
    entity_id: entityId,
    template_id: templateId,
    message: message,
    flash: flash,
    numbers: String(number) // ✅ always ensure it's a string
  };

  if (scheduleTime) {
    payload.schedule_time = scheduleTime;
  }

  try {
    const response = await axios.post("https://www.fast2sms.com/dev/bulkV2", payload, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": apiKey
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error sending SMS:", error.message);
    throw error;
  }
}

module.exports = { sendSMS };
