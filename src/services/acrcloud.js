import CryptoJS from 'crypto-js';

export const acrOptions = {
  host: import.meta.env.VITE_ACR_HOST,
  endpoint: '/v1/identify',
  signature_version: '1',
  data_type: 'audio',
  secure: true,
  access_key: import.meta.env.VITE_ACR_ACCESS_KEY,
  access_secret: import.meta.env.VITE_ACR_ACCESS_SECRET,
};

function buildStringToSign(method, uri, accessKey, dataType, signatureVersion, timestamp) {
  return [method, uri, accessKey, dataType, signatureVersion, timestamp].join('\n');
}

function sign(stringToSign, accessSecret) {
  return CryptoJS.HmacSHA1(stringToSign, accessSecret).toString(CryptoJS.enc.Base64);
}

// Envia o áudio gravado ao ACRCloud. callback(erro, resultado)
export function identify(sample, options, shouldSend, callback) {
  const timestamp = Math.floor(new Date().getTime() / 1000);
  const stringToSign = buildStringToSign(
    'POST',
    options.endpoint,
    options.access_key,
    options.data_type,
    options.signature_version,
    timestamp
  );
  const signature = sign(stringToSign, options.access_secret);

  const form = new FormData();
  form.append('sample', sample);
  form.append('access_key', options.access_key);
  form.append('data_type', options.data_type);
  form.append('signature_version', options.signature_version);
  form.append('signature', signature);
  form.append('sample_bytes', sample.size);
  form.append('timestamp', timestamp);

  if (shouldSend) {
    fetch('https://' + options.host + options.endpoint, { method: 'POST', body: form })
      .then((response) => response.json())
      .then((result) => callback(null, result))
      .catch((error) => callback(error, null));
  }
}
