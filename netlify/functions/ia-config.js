const { getStore } = require('@netlify/blobs');

const DEFAULT_CONFIG = {
  prov: 'openrouter',
  key: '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',
  model: 'openrouter/auto',
  base: 'https://openrouter.ai/api/v1'
};

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  'Content-Type': 'application/json'
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers };

  const store = getStore('fk-ia-config');
  if (event.httpMethod === 'GET') {
    const config = await store.get('config', { type: 'json' });
    return { statusCode: 200, headers, body: JSON.stringify(config || DEFAULT_CONFIG) };
  }

  if (event.httpMethod === 'PUT') {
    let input;
    try { input = JSON.parse(event.body || '{}'); } catch (e) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'JSON inválido.' }) };
    }
    const config = {
      prov: String(input.prov || DEFAULT_CONFIG.prov),
      key: String(input.key || ''),
      model: String(input.model || ''),
      base: String(input.base || '')
    };
    await store.setJSON('config', config);
    return { statusCode: 200, headers, body: JSON.stringify(config) };
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: 'Método não permitido.' }) };
};
