const store = new Map();

export function createNewsletter({ title = 'Untitled Newsletter', blocks = [] }) {
  const id = String(Date.now());
  const now = Math.floor(Date.now() / 1000);
  const newsletter = { id, title, blocks, created_at: now, updated_at: now };
  store.set(id, newsletter);
  return newsletter;
}

export function getNewsletter(id) {
  return store.get(id) || null;
}

export function listNewsletters() {
  return Array.from(store.values());
}

export function updateNewsletter(id, { title, blocks }) {
  const current = getNewsletter(id);
  if (!current) return null;
  if (title !== undefined) current.title = title;
  if (blocks !== undefined) current.blocks = blocks;
  current.updated_at = Math.floor(Date.now() / 1000);
  store.set(id, current);
  return current;
}

export function deleteNewsletter(id) {
  return store.delete(id);
}

export function addBlock(id, block) {
  const current = getNewsletter(id);
  if (!current) return null;
  current.blocks.push(block);
  current.updated_at = Math.floor(Date.now() / 1000);
  return current;
}

export function updateBlock(id, blockId, data) {
  const current = getNewsletter(id);
  if (!current) return null;
  let found = false;
  current.blocks = current.blocks.map((b) => {
    if (b.id === blockId) {
      found = true;
      return {
        ...b,
        type: data.type ?? b.type,
        content: data.content ?? b.content,
        title: data.title ?? b.title,
        url: data.url ?? b.url,
        style: data.style ?? b.style,
      };
    }
    return b;
  });
  if (!found) return 'block-not-found';
  current.updated_at = Math.floor(Date.now() / 1000);
  return current;
}

export function deleteBlock(id, blockId) {
  const current = getNewsletter(id);
  if (!current) return null;
  const lenBefore = current.blocks.length;
  current.blocks = current.blocks.filter((b) => b.id !== blockId);
  if (current.blocks.length === lenBefore) return 'block-not-found';
  current.updated_at = Math.floor(Date.now() / 1000);
  return current;
}

