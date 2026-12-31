/**
 * Compile editable design configuration to a static stylesheet. No theme IDs,
 * artist names, palette values or design-specific layouts in this renderer.
 */
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name, root), 'utf8'));
const { settings, shared, themes } = read('config/designs.json');
const site = read('config/site.json');
const pages = read('config/pages.json');
const check = (condition, message) => { if (!condition) throw new Error(message); };
const validId = value => typeof value === 'string' && /^[a-z][a-z0-9-]*$/.test(value);
const unique = (items, label) => {
  check(items.every(validId), 'Invalid ID in '+label);
  check(new Set(items).size === items.length, 'Duplicate ID in '+label);
};
const pageIds = pages.map(page=>page.slug);
unique(pageIds,'pages');
check(!pageIds.includes('home'), 'Use config/site.json for the home page.');
for(const page of pages) {
  check(typeof page.label==='string' && typeof page.title==='string' && typeof page.description==='string', 'Missing page metadata: '+page.slug);
  check(typeof page.published==='boolean' && Array.isArray(page.blocks), 'Invalid page: '+page.slug);
}
const sectionIds=site.home.sections.map(section=>section.id);
unique(sectionIds,'home sections');
check(Array.isArray(site.artist.nameParts) && site.artist.nameParts.length && site.artist.nameParts.every(x=>typeof x==='string'&&x.trim()),'Artist name is required.');
check(Array.isArray(site.instagramCarousel.excludedPaths)&&site.instagramCarousel.excludedPaths.every(path=>typeof path==='string'&&(path==='/'||/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path))), 'Invalid Instagram excluded paths');
check(typeof site.instagramCarousel.widgetCookiesDisabled==='boolean'&&Array.isArray(site.instagramCarousel.widgetCss)&&site.instagramCarousel.widgetCss.every(rule=>typeof rule==='string'),'Invalid Instagram widget settings');
check(Number.isSafeInteger(site.mediaCarousel.autoScrollMs)&&site.mediaCarousel.autoScrollMs>=0,'Invalid Media auto scroll interval');
check(Number.isSafeInteger(site.instagramCarousel.autoScrollMs)&&site.instagramCarousel.autoScrollMs>=0,'Invalid Instagram auto scroll interval');
check(!site.instagramCarousel.widgetId||/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(site.instagramCarousel.widgetId),'Invalid Instagram widget ID');
check(pageIds.includes(site.contactAction.page)&&typeof site.contactAction.label==='string'&&site.contactAction.label.trim(),'Invalid contact action');
const links=new Set();
for(const section of site.home.sections) {
  check(['artistHero','pageLinks','featuredQuote','blocks','pageGallery','biographyPreview','schedulePreview'].includes(section.type),'Unsupported section '+section.type);
  if(section.type==='artistHero' && section.ctaPage) check(pageIds.includes(section.ctaPage),'Unknown CTA page '+section.ctaPage);
  if(['featuredQuote','pageGallery','biographyPreview','schedulePreview'].includes(section.type)) check(pageIds.includes(section.sourcePage),'Unknown quote page '+section.sourcePage);
  if(section.type==='pageLinks') for(const link of section.links) {
    check(pageIds.includes(link.page),'Unknown home link '+link.page);
    links.add(link.page);
    if(link.role) check(validId(link.role),'Invalid link role '+link.role);
  }
}
unique(themes.map(theme=>theme.id),'themes');
check(themes.some(theme=>theme.id===settings.defaultDesign),'Unknown default design');
check(typeof settings.showPicker==='boolean' && typeof settings.storageKey==='string' && typeof settings.pickerLabel==='string','Invalid design settings');
function declarations(values) {
  return Object.entries(values).map(([property,value])=>{
    check(/^(--[a-z0-9-]+|[a-z][a-z0-9-]*)$/.test(property),'Invalid CSS property '+property);
    check(typeof value==='string' && !/[{};]/.test(value),'Invalid CSS value for '+property);
    return `${property}:${value};`;
  }).join('');
}
// Selector lists may contain commas inside functional selectors or attribute values.
function splitSelectors(selector) {
  const parts=[]; let start=0, depth=0, quote='', escaped=false;
  for(let i=0;i<selector.length;i++) {
    const c=selector[i];
    if(escaped){escaped=false;continue;}
    if(c==='\\'){escaped=true;continue;}
    if(quote){if(c===quote)quote='';continue;}
    if(c==='"'||c==="'"){quote=c;continue;}
    if(c==='('||c==='[')depth++;
    else if(c===')'||c===']')depth--;
    else if(c===','&&depth===0){parts.push(selector.slice(start,i).trim());start=i+1;}
  }
  parts.push(selector.slice(start).trim());
  check(!quote && depth===0 && parts.every(Boolean),'Invalid selector '+selector);
  return parts;
}
function styles(rules, scope='') {
  return rules.map(rule=>{
    check(typeof rule.selector==='string' && !/[{};]/.test(rule.selector),'Invalid selector');
    const selector=splitSelectors(rule.selector).map(s=>scope? s===':root'?scope:`${scope} ${s}`:s).join(',');
    const css=`${selector}{${declarations(rule.declarations)}}`;
    if(!rule.media)return css;
    check(/^\([^{};]+\)$/.test(rule.media),'Invalid media condition '+rule.media);
    return `@media ${rule.media}{${css}}`;
  }).join('\n');
}
let css='/* GENERATED from config/designs.json. Do not edit this file. */\n';
css+=`:root{${declarations(shared.tokens)}}\n${styles(shared.rules)}\n`;
for(const theme of themes){
  const scope=`html[data-design="${theme.id}"]`;
  css+=`${scope}{${declarations(theme.tokens)}}\n`;
  // Keep order declarations separate from the visual style rules.
  const layout=theme.home??{};
  for(const id of layout.hiddenSections??[])check(sectionIds.includes(id),'Unknown hidden section '+id);
  for(const id of layout.hiddenLinks??[])check(links.has(id),'Unknown hidden home link '+id);
  unique(layout.sectionOrder??[],theme.id+' section order');
  for(const [index,id] of (layout.sectionOrder??[]).entries()){
    check(sectionIds.includes(id),'Unknown ordered section '+id);
    css+=`${scope} [data-home-section="${id}"]{order:${index};}\n`;
  }
  css+=styles(theme.rules,scope)+'\n';
  for(const id of layout.hiddenSections??[]) css+=`${scope} [data-home-section="${id}"]{display:none;}\n`;
  for(const id of layout.hiddenLinks??[]) css+=`${scope} [data-home-link="${id}"]{display:none;}\n`;
}
writeFileSync(new URL('app/generated-designs.css',root),css);
console.log(`Validated ${pages.length} pages, ${sectionIds.length} homepage sections and ${themes.length} designs; generated ${css.length} CSS characters.`);
// Generate the brand icon from the editable artist configuration (no fixed name).
const escapeXml=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const icon=site.brandIcon;
for(const key of ['background','foreground','accent'])check(/^#[a-fA-F0-9]{6}$/.test(icon[key]),'Invalid icon colour: '+key);
const initial=Array.from(site.artist.nameParts[0])[0];
writeFileSync(new URL('app/icon.svg',root),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="${escapeXml(icon.background)}"/><text x="32" y="45" font-family="${escapeXml(icon.fontFamily)}" font-size="39" text-anchor="middle" fill="${escapeXml(icon.foreground)}">${escapeXml(initial)}</text><circle cx="47" cy="46" r="3" fill="${escapeXml(icon.accent)}"/></svg>\n`);
