'use client';

import { useEffect, useState } from 'react';
import { designs, designStorageKey, isDesignId, type DesignId } from '../content/design';

export function DesignPicker({ initialDesign }: { initialDesign: DesignId }) {
  const [selected, setSelected] = useState(initialDesign);

  useEffect(() => {
    const active = document.documentElement.dataset.design;
    if (isDesignId(active)) setSelected(active);
  }, []);

  function changeDesign(value: string) {
    if (!isDesignId(value)) return;
    document.documentElement.dataset.design = value;
    setSelected(value);
    try { localStorage.setItem(designStorageKey, value); } catch {
      // Switching still works if browser storage is blocked.
    }
  }

  return <div className="design-preview">
    <div className="design-preview-inner">
      <label htmlFor="site-design">Design preview</label>
      <select id="site-design" value={selected} onChange={event => changeDesign(event.target.value)}>
        {designs.map(design => <option key={design.id} value={design.id}>{design.label}</option>)}
      </select>
    </div>
  </div>;
}
