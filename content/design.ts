// Fixed registry shared by the stylesheet generator, server and owner studio.
import registry from '../config/designs.json';

export const designs = registry.themes.map(({ id, label }) => ({ id, label }));
export type DesignId = string;
export const designSettings = registry.settings;
export function isDesignId(value: unknown): value is DesignId {
  return typeof value==='string' && designs.some(design=>design.id===value);
}
