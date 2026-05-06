const axios = require('axios');
const phone = '9344881275';
const apiKey = 'Gl3ziJrjZweLtSEPxXk6u0sCod9mNOT5U4bVaMp7YhHWnF8AfDiyUB7hpDa4TeO2KLCIAZGjdbt9W6oE';
const message = 'Test from smart van';

async function testSMS() {
  try {
    const response = await axios.post(
      'https://www.fast2sms.com/dev/bulkV2',
      {
        route: 'q',
        message: message,
        language: 'english',
        flash: 0,
        numbers: phone,
      },
      {
        headers: {
          authorization: apiKey,
          'Content-Type': 'application/json',
        },
      }
    );
    console.log('Success Response:', response.data);
  } catch (error) {
    console.error('Failure Response:', error.response?.data || error.message);
  }
}
testSMS();
