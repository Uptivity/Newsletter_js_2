import fetch from 'node-fetch';
import { getApiKey } from './utils.js';

export async function generateImage(prompt) {
  const apiKey = getApiKey('DEEPAI_API_KEY');
  const url = 'https://api.deepai.org/api/text2img';
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'api-key': apiKey,
    },
    body: new URLSearchParams({ text: prompt }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`DeepAI request failed: ${res.status} ${text}`);
  }
  const data = await res.json();
  const imageUrl = data.output_url;
  if (!imageUrl) throw new Error('No image URL returned from DeepAI');
  return {
    image_url: imageUrl,
    local_path: null,
    timestamp: Math.floor(Date.now() / 1000),
  };
}

export async function generateTextWithPerplexity(prompt, model = 'sonar-small-chat', maxTokens = 1000) {
  const apiKey = getApiKey('PERPLEXITY_API_KEY');
  const url = 'https://api.perplexity.ai/chat/completions';
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content:
            'You are a helpful assistant that writes engaging newsletters and marketing content.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Perplexity request failed: ${res.status} ${text}`);
  }
  const data = await res.json();
  if (!data.choices || !data.choices.length) {
    throw new Error('No content generated');
  }
  return data.choices[0].message.content;
}

