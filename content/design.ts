// Configuration shared by the CSS generator and the server; only small option
// labels and IDs are passed to the client picker.
import registry from '../config/designs.json';

export const designs = registry.themes.map(({ id, label }) => ({ id, label }));
export type DesignId = string;
export const designSettings = registry.settings;
export const designStorageKey = designSettings.storageKey;

// Before-paint initialization: no client rendering of editorial content.
export const designInitScript = `(() => {
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem(${JSON.stringify(designStorageKey)});
    const valid = ${JSON.stringify(designs.map(design => design.id))};
    if (valid.includes(saved)) root.dataset.design = saved;
  } catch {}
})();`.replace(/</g, '\\u003c');
