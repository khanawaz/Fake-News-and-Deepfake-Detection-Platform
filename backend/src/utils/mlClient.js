const axios = require("axios");
const FormData = require("form-data");

const { env } = require("../config/env");

const client = axios.create({
  baseURL: env.ML_SERVICE_URL,
  timeout: 20000,
});

async function predictFakeNews(text) {
  const { data } = await client.post("/predict/text", { text });
  return data;
}

async function predictDeepfake(fileBuffer, filename, mimeType) {
  const form = new FormData();
  form.append("file", fileBuffer, { filename, contentType: mimeType });

  const { data } = await client.post("/predict/image", form, {
    headers: form.getHeaders(),
  });
  return data;
}

module.exports = { client, predictFakeNews, predictDeepfake };
