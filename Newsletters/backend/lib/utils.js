export function getApiKey(name) {
  const mapping = {
    DEEPAI_API_KEY: 'DEEP_AI',
    PERPLEXITY_API_KEY: 'PERPLEXITY_API',
  };
  const envVar = mapping[name] || name;
  const val = process.env[envVar];
  if (!val) {
    throw new Error(`Missing environment variable: ${envVar}`);
  }
  return val;
}

export function json(res, status, data) {
  res.status(status);
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

export function ok(res, data) {
  json(res, 200, data);
}

export function badRequest(res, message) {
  json(res, 400, { error: 'Bad Request', message });
}

export function internalError(res, message) {
  json(res, 500, { error: 'Internal Server Error', message });
}

