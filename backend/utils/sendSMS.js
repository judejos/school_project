const axios = require('axios');

/**
 * Send SMS via Fast2SMS API (DLT Route)
 * @param {string} phone - 10-digit Indian mobile number
 * @param {string} status - Attendance status enum
 * @param {string} studentName - Student's full name
 * @returns {Promise<boolean>} - true if SMS sent, false otherwise
 */
const sendSMS = async (phone, status, studentName) => {
  // Your DLT approved template messages
  // variables_values = pipe separated | values for {#var#} placeholders
  const templateMap = {
    IN_MORNING: {
      message: 'YOUR_DLT_TEMPLATE_ID_1',
      variables_values: `${studentName}|Morning|`
    },
    OUT_SCHOOL: {
      message: 'YOUR_DLT_TEMPLATE_ID_2',
      variables_values: `${studentName}|School|`
    },
    IN_EVENING: {
      message: 'YOUR_DLT_TEMPLATE_ID_3',
      variables_values: `${studentName}|Evening|`
    },
    OUT_HOME: {
      message: 'YOUR_DLT_TEMPLATE_ID_4',
      variables_values: `${studentName}|Home|`
    }
  };

  const template = templateMap[status];
  if (!template) {
    console.warn(`⚠️ SMS skipped: Unknown status "${status}"`);
    return false;
  }

  try {
    const response = await axios.get('https://www.fast2sms.com/dev/bulkV2', {
      params: {
        authorization: process.env.FAST2SMS_API_KEY,
        route: 'dlt',
        sender_id: process.env.FAST2SMS_SENDER_ID,
        message: template.message,
        variables_values: template.variables_values,
        numbers: phone,
        flash: '0'
      }
    });

    if (response.data.return === true) {
      console.log(`✅ SMS sent to ${phone} — ${status}`);
      return true;
    } else {
      console.log(`⚠️ SMS API false for ${phone}:`, response.data);
      return false;
    }
  } catch (err) {
    console.error('❌ SMS failed:', err.response?.data || err.message);
    return false;
  }
};

module.exports = sendSMS;
