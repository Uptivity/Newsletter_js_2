export function generateNewsletterHtml(newsletter) {
  const parts = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '    <meta charset="UTF-8">',
    '    <meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `    <title>${escapeHtml(newsletter.title)}</title>`,
    '    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet">',
    '    <style>',
    '        body { font-family: "Montserrat", sans-serif; margin: 0; padding: 20px; background: #f8fafc; }',
    '        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }',
    '        .header { background: linear-gradient(135deg, #2EA3F2, #1e88e5); color: white; padding: 30px 20px; text-align: center; }',
    '        .content { padding: 30px; }',
    '        .block { margin-bottom: 20px; }',
    '        .text-block { line-height: 1.6; color: #374151; }',
    '        .button-block { text-align: center; margin: 30px 0; }',
    '        .button { display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #2EA3F2, #1976d2); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; }',
    '        .image-block img { width: 100%; height: auto; border-radius: 8px; }',
    '        .divider { height: 1px; background: linear-gradient(to right, transparent, #d1d5db, transparent); margin: 30px 0; }',
    '    </style>',
    '</head>',
    '<body>',
    '    <div class="container">',
    '        <div class="header">',
    `            <h1>${escapeHtml(newsletter.title)}</h1>`,
    '        </div>',
    '        <div class="content">',
  ];

  for (const block of newsletter.blocks) {
    if (block.type === 'text') {
      const content = (block.content || '').replace(/\n/g, '<br>');
      parts.push(`            <div class=\"block text-block\">${content}</div>`);
    } else if (block.type === 'button') {
      const url = block.url || '#';
      parts.push(
        `            <div class=\"block button-block\"><a href=\"${escapeAttr(url)}\" class=\"button\">${escapeHtml(
          block.content || ''
        )}</a></div>`
      );
    } else if (block.type === 'image') {
      if (block.content) {
        parts.push(
          `            <div class=\"block image-block\"><img src=\"${escapeAttr(
            block.content
          )}\" alt=\"${escapeAttr(block.title || 'Newsletter image')}\" /></div>`
        );
      }
    } else if (block.type === 'divider') {
      parts.push('            <div class="block divider"></div>');
    }
  }

  parts.push('        </div>', '    </div>', '</body>', '</html>');
  return parts.join('\n');
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(s) {
  return escapeHtml(s);
}

