// Add future approved designs here and implement their scoped styles.
// Content, routes and metadata are shared between all designs.
export const designs = [
  { id: 'classic', label: 'Lawrence Brownlee — Classic' },
  { id: 'modern', label: 'Camille Sherman — Modern' },
  { id: 'portrait', label: 'Emily Edmonds — Portrait & press' },
] as const;

export type DesignId = typeof designs[number]['id'];
export const designSettings: { defaultDesign: DesignId; showPicker: boolean } = {
  defaultDesign: 'classic',
  // Set false when the final design is chosen to lock the site to defaultDesign.
  showPicker: true,
};

export const designStorageKey = 'laurenbagge-design';
export function isDesignId(value: unknown): value is DesignId {
  return designs.some(design => design.id === value);
}

// Runs before paint, preserving static HTML and avoiding a flash of the default style.
export const designInitScript = `(() => {
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem(${JSON.stringify(designStorageKey)});
    const valid = ${JSON.stringify(designs.map(design => design.id))};
    if (valid.includes(saved)) root.dataset.design = saved;
  } catch {}
})();`;
