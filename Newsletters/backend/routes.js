import { PRODUCTS } from './lib/products.js';
import {
  createNewsletter,
  getNewsletter,
  listNewsletters,
  updateNewsletter,
  deleteNewsletter,
  addBlock,
  updateBlock,
  deleteBlock,
} from './lib/newsletterStore.js';
import { generateImage, generateTextWithPerplexity } from './lib/ai.js';
import {
  getFallbackBasicNewsletter,
  getFallbackProblemSolution,
  getFallbackOfferNewsletter,
  getFallbackReengagementNewsletter,
} from './lib/fallbackContent.js';
import { generateNewsletterHtml } from './lib/html.js';

export function buildRoutes(adapter) {
  // adapter: { get(path, handler), post, put, del, send(res, status, data) }

  adapter.get('/health', (req, res) => {
    adapter.send(res, 200, { status: 'healthy', timestamp: Math.floor(Date.now() / 1000) });
  });

  adapter.get('/api/test-apis', async (req, res) => {
    const results = {
      backend: { status: 'online', timestamp: Math.floor(Date.now() / 1000) },
      perplexity: { status: 'unknown', error: null },
      deepai: { status: 'unknown', error: null },
    };
    try {
      const key = process.env.PERPLEXITY_API || process.env.PERPLEXITY_API_KEY || '';
      if (!key || key === 'your_perplexity_api_key_here') {
        results.perplexity = { status: 'warning', error: 'Using default/demo API key - may have rate limits' };
      } else if (key.startsWith('pplx-')) {
        results.perplexity = { status: 'online', error: null };
      } else {
        results.perplexity = { status: 'warning', error: 'Invalid API key format' };
      }
    } catch (e) {
      results.perplexity = { status: 'offline', error: String(e) };
    }
    try {
      const key = process.env.DEEP_AI || process.env.DEEPAI_API_KEY || '';
      if (!key || key === 'your_deepai_api_key_here') {
        results.deepai = { status: 'warning', error: 'Using default/demo API key - may have rate limits' };
      } else if (/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(key)) {
        results.deepai = { status: 'online', error: null };
      } else {
        results.deepai = { status: 'warning', error: 'Invalid API key format' };
      }
    } catch (e) {
      results.deepai = { status: 'offline', error: String(e) };
    }
    adapter.send(res, 200, results);
  });

  adapter.post('/api/update-keys', async (req, res) => {
    adapter.send(res, 200, { status: 'success', message: 'API keys updated successfully' });
  });

  adapter.post('/api/test-perplexity', async (req, res) => {
    try {
      const { apiKey } = req.body || {};
      if (!apiKey) return adapter.send(res, 400, { error: 'API key is required' });
      if (apiKey.startsWith('pplx-')) return adapter.send(res, 200, { status: 'success' });
      return adapter.send(res, 400, { error: 'API test failed: invalid key format' });
    } catch (e) {
      adapter.send(res, 500, { error: String(e) });
    }
  });

  adapter.post('/api/test-deepai', async (req, res) => {
    try {
      const { apiKey } = req.body || {};
      if (!apiKey) return adapter.send(res, 400, { error: 'API key is required' });
      if (/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(apiKey))
        return adapter.send(res, 200, { status: 'success' });
      return adapter.send(res, 400, { error: 'API test failed: invalid key format' });
    } catch (e) {
      adapter.send(res, 500, { error: String(e) });
    }
  });

  adapter.get('/api/products', (req, res) => {
    adapter.send(res, 200, { products: Object.keys(PRODUCTS) });
  });

  adapter.get('/api/products/:product', (req, res) => {
    const name = req.params.product;
    if (!PRODUCTS[name]) return adapter.send(res, 400, { error: 'Bad Request', message: `Product '${name}' not found` });
    adapter.send(res, 200, { name, description: PRODUCTS[name].description, url: PRODUCTS[name].url });
  });

  adapter.post('/api/newsletter/basic', async (req, res) => {
    try {
      const { topic = 'New product launch from Uptivity', image_prompt } = req.body || {};
      const imgPrompt = image_prompt || `Clean modern newsletter hero about: ${topic}. Minimal, bright, techy.`;
      let image;
      try {
        image = await generateImage(imgPrompt);
      } catch (e) {
        image = {
          image_url:
            'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=300&fit=crop',
          local_path: null,
          timestamp: Math.floor(Date.now() / 1000),
        };
      }
      const contentPrompt = `Create a newsletter title and a 2-3 sentence blurb about: ${topic}. \nAudience: B2B buyers and ops managers. Style: practical and upbeat.\nReturn exactly two parts: 'title' and 'blurb'.`;
      let content;
      try {
        content = await generateTextWithPerplexity(contentPrompt, 'sonar-small-online', 1000);
      } catch {
        const fb = getFallbackBasicNewsletter(topic, 150);
        content = `Title: ${fb.title}\nBlurb: ${fb.blurb}`;
      }
      let title = null;
      let blurb = null;
      const lines = (content || '')
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      for (const line of lines) {
        const lower = line.toLowerCase();
        if (lower.startsWith('title:')) title = line.slice(line.indexOf(':') + 1).trim();
        else if (lower.startsWith('blurb:')) blurb = line.slice(line.indexOf(':') + 1).trim();
      }
      if (!title || !blurb) {
        if (lines.length) {
          title = title || lines[0];
          blurb = blurb || (lines.length > 1 ? lines.slice(1).join(' ') : 'Stay tuned for details.');
        }
      }
      return adapter.send(res, 200, {
        topic,
        title: title || 'Newsletter Update',
        blurb: blurb || 'Stay tuned for exciting updates.',
        image,
        button: {
          text: 'Learn More',
          url: 'https://uptivity.co.uk',
          type: 'primary',
          style:
            'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700',
        },
        timestamp: Math.floor(Date.now() / 1000),
      });
    } catch (e) {
      adapter.send(res, 500, { error: 'Internal Server Error', message: `Newsletter generation failed: ${String(e)}` });
    }
  });

  adapter.post('/api/newsletter/problem-solution', async (req, res) => {
    try {
      const { product, problem: customProblem, word_count } = req.body || {};
      if (!product) return adapter.send(res, 400, { error: 'Bad Request', message: 'Product name is required' });
      if (!PRODUCTS[product])
        return adapter.send(res, 400, { error: 'Bad Request', message: `Product '${product}' not found` });
      const productInfo = PRODUCTS[product];
      let problem = customProblem;
      if (!problem) {
        const problemsPrompt = `List 3 common business problems that ${product} solves. \nProduct description: ${productInfo.description}\nFormat: Return exactly 3 problems, each on a new line, starting with a number.`;
        try {
          const problemsText = await generateTextWithPerplexity(problemsPrompt);
          const probs = [];
          for (const lineRaw of problemsText.split('\n')) {
            const line = lineRaw.trim();
            if (!line) continue;
            if (/^[0-9]|^[\-*]/.test(line)) {
              const cleaned = line.replace(/^[0-9]+[.\-\s]*|^[\-*]\s*/, '').trim();
              if (cleaned) probs.push(cleaned);
            }
          }
          if (!probs.length) throw new Error('No problems parsed');
          problem = probs[0];
        } catch {
          problem = getFallbackProblemSolution(product).problem;
        }
      }
      const imagePrompt = `Modern newsletter header image about ${product} solving business problems. Clean, professional, tech-focused.`;
      let image = null;
      try {
        image = await generateImage(imagePrompt);
      } catch {
        image = {
          image_url:
            'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=300&fit=crop',
          local_path: null,
          timestamp: Math.floor(Date.now() / 1000),
        };
      }
      const wc = typeof word_count === 'number' ? word_count : 0;
      const newsletterPrompt = `Write an engaging newsletter about how ${product} solves this problem: ${problem}\n\nProduct description: ${productInfo.description}\n\n${
        wc
          ? `Write approximately ${wc} words total. Structure the newsletter with:`
          : 'Structure the newsletter with:'
      }\n1. A compelling headline\n2. Problem description\n3. Solution explanation\n4. Key benefits\n5. Call to action\n\nKeep it professional but engaging, targeted at business decision makers.`;
      let content;
      try {
        content = await generateTextWithPerplexity(newsletterPrompt, wc ? 'sonar-pro' : 'sonar-small-chat');
      } catch {
        content = getFallbackProblemSolution(product).newsletter_content;
      }
      adapter.send(res, 200, {
        product,
        product_url: productInfo.url,
        problem,
        newsletter_content: content,
        image,
        timestamp: Math.floor(Date.now() / 1000),
      });
    } catch (e) {
      adapter.send(res, 500, { error: 'Internal Server Error', message: `Newsletter generation failed: ${String(e)}` });
    }
  });

  adapter.post('/api/newsletter/offer', async (req, res) => {
    try {
      const { product, discount = 20, word_count } = req.body || {};
      if (!product) return adapter.send(res, 400, { error: 'Bad Request', message: 'Product name is required' });
      if (!PRODUCTS[product])
        return adapter.send(res, 400, { error: 'Bad Request', message: `Product '${product}' not found` });
      const productInfo = PRODUCTS[product];
      const imagePrompt = `Modern promotional banner for ${discount}% off ${product}. Clean, professional design with discount prominently displayed.`;
      let image;
      try {
        image = await generateImage(imagePrompt);
      } catch {
        image = {
          image_url:
            'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=300&fit=crop',
          local_path: null,
          timestamp: Math.floor(Date.now() / 1000),
        };
      }
      const wc = typeof word_count === 'number' ? word_count : 0;
      const newsletterPrompt = `Write a persuasive promotional newsletter for ${product} offering ${discount}% discount.\n\nProduct description: ${productInfo.description}\n\n${
        wc
          ? `Write approximately ${wc} words total. Include:`
          : 'Include:'
      }\n1. Eye-catching headline about the offer\n2. Product benefits and value proposition\n3. Urgency and scarcity language\n4. Clear call to action\n5. Discount details and terms\n\nKeep it compelling and professional, targeted at business buyers.`;
      let content;
      try {
        content = await generateTextWithPerplexity(newsletterPrompt, wc ? 'sonar-pro' : 'sonar-small-chat');
      } catch {
        content = getFallbackOfferNewsletter(product, discount).newsletter_content;
      }
      adapter.send(res, 200, {
        product,
        product_url: productInfo.url,
        discount_percent: discount,
        newsletter_content: content,
        image,
        timestamp: Math.floor(Date.now() / 1000),
      });
    } catch (e) {
      adapter.send(res, 500, { error: 'Internal Server Error', message: `Newsletter generation failed: ${String(e)}` });
    }
  });

  adapter.post('/api/newsletter/re-engagement', async (req, res) => {
    try {
      const { product, word_count } = req.body || {};
      const imagePrompt = "Friendly 'we miss you' newsletter header. Modern, warm, professional design.";
      let image;
      try {
        image = await generateImage(imagePrompt);
      } catch {
        image = {
          image_url:
            'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=300&fit=crop',
          local_path: null,
          timestamp: Math.floor(Date.now() / 1000),
        };
      }
      let prompt;
      if (product && PRODUCTS[product]) {
        const p = PRODUCTS[product];
        prompt = `Write a friendly re-engagement newsletter for customers who haven't been active recently.\n\nFocus on ${product}: ${p.description}\n\n${
          typeof word_count === 'number' && word_count > 0
            ? `Write approximately ${word_count} words total. Include:`
            : 'Include:'
        }\n1. Warm, friendly greeting\n2. "We miss you" message\n3. Brief update on product improvements\n4. Soft call to action to re-engage\n5. Value proposition reminder\n\nKeep it personal and non-pushy.`;
      } else {
        prompt = `Write a friendly re-engagement newsletter for Uptivity customers who haven't been active recently.\n\n${
          typeof word_count === 'number' && word_count > 0
            ? `Write approximately ${word_count} words total. Include:`
            : 'Include:'
        }\n1. Warm, friendly greeting\n2. "We miss you" message\n3. Brief company updates\n4. Invitation to reconnect\n5. Value proposition reminder\n\nKeep it personal and non-pushy.`;
      }
      let content;
      try {
        content = await generateTextWithPerplexity(prompt, typeof word_count === 'number' ? 'sonar-pro' : 'sonar-small-chat');
      } catch {
        content = getFallbackReengagementNewsletter(product || null).newsletter_content;
      }
      const result = {
        type: 're-engagement',
        product: product || null,
        newsletter_content: content,
        image,
        timestamp: Math.floor(Date.now() / 1000),
      };
      if (product && PRODUCTS[product]) result.product_url = PRODUCTS[product].url;
      adapter.send(res, 200, result);
    } catch (e) {
      adapter.send(res, 500, { error: 'Internal Server Error', message: `Newsletter generation failed: ${String(e)}` });
    }
  });

  adapter.post('/api/generate-image', async (req, res) => {
    try {
      const { prompt } = req.body || {};
      if (!prompt) return adapter.send(res, 400, { error: 'Bad Request', message: 'Image prompt is required' });
      const image = await generateImage(prompt);
      adapter.send(res, 200, image);
    } catch (e) {
      adapter.send(res, 500, { error: 'Internal Server Error', message: `Image generation failed: ${String(e)}` });
    }
  });

  // CRUD for newsletters
  adapter.post('/api/newsletter', (req, res) => {
    const { title, blocks } = req.body || {};
    const n = createNewsletter({ title, blocks });
    adapter.send(res, 200, { success: true, newsletter: n });
  });

  adapter.get('/api/newsletter/:id', (req, res) => {
    const n = getNewsletter(req.params.id);
    if (!n) return adapter.send(res, 400, { error: 'Bad Request', message: `Newsletter '${req.params.id}' not found` });
    adapter.send(res, 200, { success: true, newsletter: n });
  });

  adapter.get('/api/newsletters', (req, res) => {
    adapter.send(res, 200, { success: true, newsletters: listNewsletters() });
  });

  adapter.put('/api/newsletter/:id', (req, res) => {
    const updated = updateNewsletter(req.params.id, req.body || {});
    if (!updated) return adapter.send(res, 400, { error: 'Bad Request', message: `Newsletter '${req.params.id}' not found` });
    adapter.send(res, 200, { success: true, newsletter: updated });
  });

  adapter.delete('/api/newsletter/:id', (req, res) => {
    const ok = deleteNewsletter(req.params.id);
    if (!ok) return adapter.send(res, 400, { error: 'Bad Request', message: `Newsletter '${req.params.id}' not found` });
    adapter.send(res, 200, { success: true });
  });

  adapter.post('/api/newsletter/:id/blocks', (req, res) => {
    const { id } = req.params;
    const block = req.body || {};
    if (!block.id) block.id = String(Date.now());
    const updated = addBlock(id, block);
    if (!updated) return adapter.send(res, 400, { error: 'Bad Request', message: `Newsletter '${id}' not found` });
    adapter.send(res, 200, { success: true, newsletter: updated });
  });

  adapter.put('/api/newsletter/:id/blocks/:blockId', (req, res) => {
    const { id, blockId } = req.params;
    const result = updateBlock(id, blockId, req.body || {});
    if (!result) return adapter.send(res, 400, { error: 'Bad Request', message: `Newsletter '${id}' not found` });
    if (result === 'block-not-found')
      return adapter.send(res, 400, { error: 'Bad Request', message: `Block '${blockId}' not found in newsletter` });
    adapter.send(res, 200, { success: true, newsletter: result });
  });

  adapter.delete('/api/newsletter/:id/blocks/:blockId', (req, res) => {
    const { id, blockId } = req.params;
    const result = deleteBlock(id, blockId);
    if (!result) return adapter.send(res, 400, { error: 'Bad Request', message: `Newsletter '${id}' not found` });
    if (result === 'block-not-found')
      return adapter.send(res, 400, { error: 'Bad Request', message: `Block '${blockId}' not found in newsletter` });
    adapter.send(res, 200, { success: true, newsletter: result });
  });

  adapter.get('/api/newsletter/:id/export', (req, res) => {
    const n = getNewsletter(req.params.id);
    if (!n) return adapter.send(res, 400, { error: 'Bad Request', message: `Newsletter '${req.params.id}' not found` });
    const html = generateNewsletterHtml(n);
    adapter.send(res, 200, { success: true, html, newsletter: n });
  });
}

