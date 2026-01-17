// import { shurjopay_config } from '../../shurjopay_config.js';

// //Getting credentials from shurjopay_config.js file
// const sp_endpoint = shurjopay_config.SP_ENDPOINT;
// const sp_username= shurjopay_config.SP_USERNAME;
// const sp_password = shurjopay_config.SP_PASSWORD;
// const sp_prefix = shurjopay_config.SP_PREFIX;
// const sp_return_url = shurjopay_config.SP_RETURN_URL;

const URL = window.location.href;

const config = {
  SP_ENDPOINT: 'https://sandbox.shurjopayment.com',
  SP_USERNAME: 'sp_sandbox',
  SP_PASSWORD: 'pyyk97hu&6u6',
  SP_PREFIX: 'sp',
  SP_RETURN_URL: `${URL}/payment-response`,
};

type TAuthenticationResponse = {
  token: string;
  store_id: number;
  execute_url: string;
  token_type: 'Bearer';
  sp_code: '200';
  message: string;
  token_create_time: string;
  expires_in: number;
};
async function authentication(): Promise<TAuthenticationResponse> {
  //initiate authentication details which is hold api response
  let token_details: TAuthenticationResponse | undefined;
  if (config.SP_USERNAME && config.SP_PASSWORD) {
    await fetch(`${config.SP_ENDPOINT}/api/get_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        //request body credentials
        username: config.SP_USERNAME,
        password: config.SP_PASSWORD,
      }),
    })
      //response received as json
      .then((response) => response.json())
      .then((tokenDetails) => {
        token_details = tokenDetails;
      })
      .catch((error) => {
        //error handler if any problem to fetch api
        console.error('Error:', error);
      });
    if (token_details) return token_details;
    else throw new Error('Invalid Api response');
  } else {
    throw new Error('Authentication Error');
  }
}

type paymentFormData = {
  amount: number;
  currency: string;
  customer_phone: string;
  customer_name: string;
  customer_city: string;
  customer_address: string;
  customer_post_code: string;
  customer_email: string;
};
async function makePayment(order_id: string, form_data: paymentFormData) {
  //Getting Ip from User device

  //call authentication function for getting token details with store id
  const token_details = await authentication();
  const { token, token_type, store_id } = token_details;
  //initiate make payment details which is hold api response
  let makePayment_details = ' ';

  //Checking all necessary values and formate
  if (form_data.amount > 0) {
    //fetching payment url from makePayment api
    await fetch(`${config.SP_ENDPOINT}/api/secret-pay`, {
      method: 'POST',
      headers: {
        //request header credentials
        authorization: `${token_type} ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        //request body credentials
        prefix: config.SP_PREFIX,
        store_id: store_id,
        token: token,
        return_url: config.SP_RETURN_URL,
        cancel_url: config.SP_RETURN_URL,
        order_id: order_id,
        ...form_data,
      }),
    })
      //response received as json
      .then((response) => response.json())
      .then((makePaymentDetails) => {
        makePayment_details = makePaymentDetails;
      })
      .catch((error) => {
        //error handler if any problem to fetch api
        console.error('Error:', error);
      });
    return makePayment_details;
  } else {
    return 'shurjoPay Payment Failed';
  }
}

async function verifyPayment(sp_order_id: string) {
  //call authentication function for getting token details.
  const token_details = await authentication();
  const { token, token_type } = token_details;
  let verify_status = ' ';
  if (sp_order_id) {
    await fetch(`${config.SP_ENDPOINT}/api/verification`, {
      method: 'POST',
      headers: {
        //request header credentials
        authorization: `${token_type} ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        //request body credentials
        order_id: sp_order_id,
      }),
    })
      //response received as json
      .then((response) => response.json())
      .then((paymentDetails) => {
        verify_status = paymentDetails;
      })
      .catch((error) => {
        //error handler if any problem to fetch api
        console.error('Error:', error);
      });

    return verify_status;
  } else {
    return 'Payment Verification Failure';
  }
}

/*
 * Export functions and return values
 */
export { makePayment, verifyPayment };
