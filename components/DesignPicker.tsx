'use client';

import { useEffect, useState } from 'react';

type Props = {
  initialDesign: string;
  options: { id: string; label: string }[];
  storageKey: string;
  label: string;
};
export function DesignPicker({ initialDesign, options, storageKey, label }: Props) {
  const [selected, setSelected] = useState(initialDesign);
  useEffect(() => {
    const active = document.documentElement.dataset.design;
    if (active && options.some(option => option.id === active)) setSelected(active);
  }, [options]);

  function changeDesign(value: string) {
    if (!options.some(option => option.id === value)) return;
    document.documentElement.dataset.design = value;
    setSelected(value);
    try { localStorage.setItem(storageKey, value); } catch {
      // Switching still works if browser storage is blocked.
    }
  }

  return <div className="design-preview">
    <div className="design-preview-inner">
      <label htmlFor="site-design">{label}</label>
      <select id="site-design" value={selected} onChange={event => changeDesign(event.target.value)}>
        {options.map(design => <option key={design.id} value={design.id}>{design.label}</option>)}
      </select>
    </div>
  </div>;
}
