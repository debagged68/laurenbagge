import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('new page and design can be added using configuration alone', () => {
  const tmp=mkdtempSync(join(tmpdir(),'artist-config-'));
  try {
    cpSync(new URL('../config',import.meta.url),join(tmp,'config'),{recursive:true});
    mkdirSync(join(tmp,'scripts')); mkdirSync(join(tmp,'app'));
    cpSync(new URL('./generate-designs.mjs',import.meta.url),join(tmp,'scripts','generate-designs.mjs'));
    const path=name=>join(tmp,'config',name+'.json');
    const read=name=>JSON.parse(readFileSync(path(name),'utf8'));
    const write=(name,data)=>writeFileSync(path(name),JSON.stringify(data,null,2));
    const pages=read('pages'), site=read('site'), registry=read('designs');
    pages.push({slug:'test-page',label:'Test page',title:'Test page',description:'Configuration-only test',published:false,navigation:true,blocks:[]});
    site.home.sections.find(section=>section.type==='pageLinks').links.push({page:'test-page'});
    registry.themes.push({id:'test-theme',label:'Test theme',tokens:{'--ink':'#123456'},rules:[{selector:'.hero',declarations:{display:'flex'}}],home:{hiddenLinks:['test-page'],sectionOrder:site.home.sections.map(section=>section.id)}});
    registry.settings.defaultDesign='test-theme';
    write('site',site);write('pages',pages);write('designs',registry);
    const run=()=>spawnSync(process.execPath,[join(tmp,'scripts','generate-designs.mjs')],{encoding:'utf8'});
    const result=run();
    assert.equal(result.status,0,result.stderr);
    const css=readFileSync(join(tmp,'app','generated-designs.css'),'utf8');
    assert.match(css,/html\[data-design="test-theme"\]\{--ink:#123456;/);
    assert.match(css,/html\[data-design="test-theme"\] \.hero\{display:flex;/);
    assert.match(css,/\[data-home-link="test-page"\]\{display:none;/);
    registry.settings.defaultDesign='not-a-design';write('designs',registry);
    assert.notEqual(run().status,0,'Unknown default must be rejected');
  } finally {rmSync(tmp,{recursive:true,force:true});}
});

test('Woodbine hero title splits at the portrait boundary and the arrow stays centered',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const theme=registry.themes.find(t=>t.id==='lauren-woodbine');
  const last=(selector,media)=>theme.rules.filter(r=>r.selector===selector&&r.media===media).at(-1).declarations;
  assert.equal(last('.hero h1').transform,'translateY(50%)');
  assert.equal(last('.hero h1')['line-height'],'.9');
  assert.equal(theme.tokens['--hero-header-height'],'94px');
  assert.equal(last('body','(max-width: 720px)')['--hero-header-height'],'104px');
  assert.equal(last('body:has(.home-layout) .header').height,'var(--hero-header-height)');
  assert.equal(last('body:has(.home-layout) .header','(max-width: 720px)').height,'var(--hero-header-height)');
  assert.equal(last('.hero,.hero-with-image').height,'max(0px, calc(100svh - var(--hero-header-height) - var(--hero-name-size) * .9 - var(--hero-name-bottom-gap)))');
  assert.ok(!theme.rules.some(r=>r.selector==='.hero,.hero-with-image'&&r.media==='(max-width: 720px)'&&r.declarations.height));
  assert.equal(theme.tokens['--hero-name-bottom-gap'],'clamp(.75rem,2svh,1.25rem)');
  assert.equal(theme.tokens['--hero-name-size'],'min(clamp(3.4rem, 10.5vw, 10.5rem), max(2.55rem, calc((100svh - var(--hero-header-height) - 6rem) / 1.8)))');
  assert.equal(last('body','(max-width: 720px)')['--hero-name-size'],'min(clamp(2.55rem,14vw,6rem), max(2.55rem, calc((100svh - var(--hero-header-height) - 6rem) / 1.8)))');
  // The second line extends .9 font-size below the portrait, so reserve
  // that space plus the header and a small lower margin on each viewport.
  for(const [width,height] of [[1363,936],[1440,768],[1920,1080],[1024,600],[390,844],[360,640],[640,360],[1366,400]]){
    const mobile=width<=720, header=mobile?104:94;
    const preferred=Math.min(mobile?96:168,Math.max(mobile?40.8:54.4,width*(mobile?.14:.105)));
    const name=Math.min(preferred,Math.max(40.8,(height-header-96)/1.8));
    const gap=Math.min(20,Math.max(12,height*.02));
    const portrait=Math.max(0,height-header-name*.9-gap);
    assert.ok(header+portrait+name*.9<=height-gap+.001, `Full name fits ${width}x${height}`);
  }
  assert.equal(last('.hero h1').color,'var(--fairy-pale)');
  assert.equal(last('.hero .eyebrow').color,'var(--iguana)');
  assert.equal(theme.tokens['--iguana'],'#818455');
  assert.equal(last('h2,h3,h4,h5,h6,.page-subtitle,.draft h2').color,'var(--iguana)');
  assert.equal(last('.page-subtitle,.schedule-preview .section-heading h2,.diary > h2,.contact-address > h2').color,'var(--rhubarb)');
  assert.equal(last('.instagram-heading h2').color,'var(--iguana)');
  assert.equal(last('.contact-address .contact-email').color,'var(--fairy-pale)');
  assert.equal(last('.contact-address .contact-email').background,'var(--rhubarb)');
  assert.equal(last('.biography-excerpt h2').color,'var(--iguana)');
  assert.equal(last('.hero .eyebrow')['font-size'],'1.7rem');
  assert.equal(last('.hero .eyebrow','(max-width: 720px)')['font-size'],'max(.6875rem, calc(var(--hero-name-size) * .2))');
  assert.equal(last('.hero-scroll','(max-width: 720px)').bottom,'calc(var(--hero-name-size) * .9 + 4.25rem)');
  assert.equal(last('.hero .picture figcaption','(max-width: 720px)').bottom,'calc(var(--hero-name-size) * .9 + .125rem)');
  assert.equal(theme.tokens['--portrait-stage'],'var(--ink)');
  assert.equal(theme.tokens['--ink'],'#3D2D2E');
  assert.ok(!theme.rules.some(rule=>Object.values(rule.declarations).some(value=>/rgba\(0,0,0,/.test(value))));
  assert.equal(last('.hero .picture img')['object-position'],'70% top');
  assert.equal(last('.hero .picture img','(max-width: 720px)')['object-position'],'76% top');
  assert.equal(last('body:has(.home-layout) .header')['margin-bottom'],'0');
  assert.equal(last('body:has(.home-layout) .header','(max-width: 720px)')['margin-bottom'],'0');
  assert.equal(last('.hero-scroll').left,'50%');
  assert.equal(last('.hero-scroll','(max-width: 720px)').left,'50%');
  assert.equal(registry.shared.rules.find(r=>r.selector==='.navigation'&&!r.media).declarations['align-items'],'center');
  assert.equal(last('.navigation a')['align-items'],'center');
  assert.equal(last('.navigation a')['min-height'],'44px');
  assert.equal(last('.navigation a[data-nav-contact]')['align-items'],'center');
  assert.equal(last('.hero .picture figcaption').background,'transparent');
  assert.equal(last('.hero .picture figcaption').color,'var(--fairy-pale)');
});

test('biography portrait floats within the text on desktop and mobile, with default subheading',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const photo=registry.shared.rules.find(r=>r.selector==='.biography-page-photo'&&!r.media);
  const mobile=registry.shared.rules.find(r=>r.selector==='.biography-page-photo'&&r.media==='(max-width: 760px)');
  assert.equal(photo.declarations.float,'right');
  assert.equal(photo.declarations.margin,'0 0 1.5rem clamp(1.25rem,3vw,3rem)');
  for(const selector of ['intro','page-content','prose']) {
    const copy=registry.shared.rules.find(r=>r.selector==='article.inner-page.biography-page-layout .biography-page-copy .'+selector);
    assert.equal(copy.declarations['font-size'],selector==='intro'?'calc(clamp(.9rem,1.12vw,.94rem) + var(--body-copy-step))':'clamp(.9rem,1.12vw,.94rem)');
  }
  assert.equal(photo.declarations.width,'30%');
  assert.equal(mobile.declarations.float,'right');
  assert.equal(mobile.declarations.width,'42%');
  assert.equal(mobile.declarations.margin,'0 0 .9rem .85rem');
  const pages=JSON.parse(readFileSync(new URL('../config/pages.json',import.meta.url),'utf8'));
  assert.equal(pages.find(p=>p.layout==='biography').subtitle,'About Lauren');
});

test('Woodbine intro and diary date colours match the compact gallery layout',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const woodbine=registry.themes.find(t=>t.id==='lauren-woodbine');
  const rule=(rules,selector,media)=>rules.find(r=>r.selector===selector&&r.media===media).declarations;
  assert.equal(rule(woodbine.rules,'.biography-excerpt > p')['font-size'],'calc(clamp(.875rem,1.1vw,.9rem) + var(--body-copy-step))');
  assert.equal(rule(woodbine.rules,'.diary-card-date').background,'var(--fairy)');
  assert.equal(rule(woodbine.rules,'.diary-card-date').color,'var(--ink)');
  assert.equal(rule(registry.shared.rules,'.media-carousel')['--media-ideal-height'],'clamp(255px, 42cqw, 480px)');
  assert.equal(rule(registry.shared.rules,'.media-slide').width,'calc(var(--media-tile-height) * var(--media-photo-aspect))');
  assert.equal(rule(registry.shared.rules,'.media-slide').flex,'0 0 auto');
  assert.equal(rule(registry.shared.rules,'.media-photo-link').height,'var(--media-tile-height)');
  assert.equal(rule(registry.shared.rules,'.media-carousel')['--media-tile-height'],'min(var(--media-ideal-height), calc(100cqw / var(--media-max-aspect)))');
  const img=rule(registry.shared.rules,'.media-slide img');
  assert.equal(img.width,'100%');
  assert.equal(img.height,'100%');
  assert.equal(img['object-fit'],'contain');
  assert.ok(!registry.shared.rules.some(r=>r.selector==='.media-motion'));
  assert.equal(rule(registry.shared.rules,'.media-carousel','(max-width: 600px)')['--media-ideal-height'],'clamp(175px, 84cqw, 350px)');
  const site=JSON.parse(readFileSync(new URL('../config/site.json',import.meta.url),'utf8'));
  assert.equal(site.mediaCarousel.autoScrollMs,site.instagramCarousel.autoScrollMs);
});

test('Photography carousel switches axis only at the existing mobile breakpoint',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const rule=(selector,media)=>registry.shared.rules.filter(r=>r.selector===selector&&r.media===media).at(-1).declarations;
  assert.equal(rule('.media-track')['scroll-snap-type'],'x mandatory');
  assert.equal(rule('.media-track')['overflow-x'],'auto');
  const mobile=rule('.media-track','(max-width: 600px)');
  assert.equal(mobile['flex-direction'],'column');
  assert.equal(mobile['overflow-y'],'auto');
  assert.equal(mobile['overflow-x'],'hidden');
  assert.equal(mobile['scroll-snap-type'],'y proximity');
  assert.equal(rule('.media-arrow','(max-width: 600px)').transform,'rotate(90deg)');
  assert.equal(rule('.media-previous','(max-width: 600px)')['grid-row'],'1');
  assert.equal(rule('.media-next','(max-width: 600px)')['grid-row'],'3');
  assert.equal(rule('.media-track','(max-width: 600px)')['max-height'],'65svh');
});

test('all schedule photographs use a uniform monochrome frame without changing the date overlay',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const rule=registry.shared.rules.find(r=>r.selector==='.diary-card-photo img');
  assert.equal(rule.declarations.width,'100%');
  assert.equal(rule.declarations['aspect-ratio'],'4 / 3');
  assert.equal(rule.declarations['object-fit'],'cover');
  assert.equal(rule.declarations.filter,'grayscale(1)');
  assert.ok(!registry.shared.rules.some(r=>r.selector==='.diary-card-venue-photo .picture img'));
  const date=registry.shared.rules.find(r=>r.selector==='.diary-card-photo .diary-card-date');
  assert.equal(date.declarations.position,'absolute');
  assert.equal(date.declarations.filter,undefined);
});

test('schedule labels are subdued and readable; date badges are slightly enlarged',()=>{
  const {shared}=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const rule=(selector)=>shared.rules.find(r=>r.selector===selector).declarations;
  const caption=rule('.diary-card-figure figcaption');
  assert.equal(caption.color,'#fff');
  assert.equal(caption.background,'transparent');
  assert.equal(caption['text-shadow'],'none');
  assert.equal(caption['font-size'],'.625rem');
  assert.equal(rule('.diary-card-figure figcaption .photo-subject')['font-size'],'.6875rem');
  assert.equal(caption['font-weight'],'400');
  assert.equal(rule('.diary-card-figure figcaption .photo-subject')['font-weight'],'400');
  assert.equal(rule('.diary-card-figure figcaption a').color,'inherit');
  const date=rule('.diary-card-photo .diary-card-date');
  assert.equal(date.padding,'.733rem .96rem');
  assert.equal(date['font-size'],'1.133rem');
});

test('homepage performance headings are smaller without changing full schedule typography',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const woodbine=registry.themes.find(t=>t.id==='lauren-woodbine');
  const size=(rules,selector)=>rules.find(r=>r.selector===selector).declarations['font-size'];
  assert.equal(size(woodbine.rules,'.schedule-preview .section-heading h2'),'clamp(1.5rem,2.65vw,2.35rem)');
  assert.equal(size(registry.shared.rules,'.schedule-preview .diary-compact .diary-details h3'),'clamp(1.15rem,2vw,1.7rem)');
  assert.equal(size(registry.shared.rules,'.diary-details h3'),'clamp(1.3rem,2.4vw,2rem)');
});

test('media and embedded Instagram carousel controls use Rhubarb red and pale pink chevrons',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  assert.equal(registry.shared.tokens['--carousel-arrow'],'#77202F');
  const arrow=registry.shared.rules.find(r=>r.selector==='.media-arrow').declarations;
  assert.equal(registry.shared.tokens['--carousel-arrow-ink'],'#faedf0');
  assert.equal(arrow.background,'var(--carousel-arrow)');
  assert.equal(arrow.border,'1px solid var(--carousel-arrow)');
  assert.equal(arrow.color,'var(--carousel-arrow-ink) !important');
  const site=JSON.parse(readFileSync(new URL('../config/site.json',import.meta.url),'utf8'));
  const css=site.instagramCarousel.widgetCss.join(' ');
  assert.ok(css.includes('.es-carousel-arrow-control { background: var(--carousel-arrow, #77202F) !important; color: var(--carousel-arrow-ink, #faedf0)'));
  assert.ok(css.includes('fill: var(--carousel-arrow-ink, #faedf0)'));
  assert.ok(css.includes('stroke: var(--carousel-arrow-ink, #faedf0)'));
  assert.ok(css.includes('.es-carousel-arrow-control-container-next svg'));
});

test('Woodbine biography portrait overlaps the panel edge safely without losing text wrap',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const woodbine=registry.themes.find(t=>t.id==='lauren-woodbine');
  const rule=(selector,media)=>woodbine.rules.find(r=>r.selector===selector&&r.media===media).declarations;
  const panel=rule('article.inner-page.biography-page-layout');
  assert.equal(panel.padding,'var(--bio-panel-padding)');
  assert.equal(panel['padding-block'],'clamp(1.5rem,3.5vw,3.5rem)');
  assert.equal(panel['min-height'],'0');
  assert.equal(panel['--bio-panel-padding'],'clamp(2rem,5vw,5rem)');
  assert.equal(panel['--bio-reference-photo-width'],'calc((var(--bio-original-width) - 2 * var(--bio-panel-padding)) * .4)');
  assert.equal(panel['--bio-photo-width'],'calc(var(--bio-reference-photo-width) * .75)');
  assert.equal(panel['--bio-photo-outside'],'calc(var(--bio-reference-photo-width) / 3)');
  assert.equal(panel['--bio-outer-gutter'],'clamp(1rem,3vw,2.5rem)');
  const withPhoto=rule('article.inner-page.biography-page-layout.biography-page-with-photo');
  assert.equal(withPhoto['--bio-panel-end'],'calc(var(--bio-outer-gutter) + var(--bio-photo-outside))');
  assert.equal(withPhoto['margin-right'],'var(--bio-panel-end)');
  assert.equal(rule('.biography-page-photo')['margin-right'],'calc(2 * var(--bio-outer-gutter) - var(--bio-panel-padding) - var(--bio-panel-end))');
  const mobile=rule('article.inner-page.biography-page-layout','(max-width: 720px)');
  assert.equal(mobile['--bio-panel-padding'],'1.35rem');
  assert.equal(mobile['padding-block'],'1.15rem');
  assert.equal(rule('article.inner-page.biography-page-layout.biography-page-with-photo','(max-width: 720px)')['--bio-left-gutter'],'.75rem');
  assert.equal(rule('article.inner-page.biography-page-layout.biography-page-with-photo','(max-width: 760px)')['--bio-reference-photo-width'],'calc((var(--bio-original-width) - 2 * var(--bio-panel-padding)) * .67)');
  assert.equal(rule('article.inner-page.biography-page-layout.biography-page-with-photo','(max-width: 760px)')['--bio-photo-width'],'calc(var(--bio-reference-photo-width) * .75)');
  assert.equal(rule('.biography-page-photo','(max-width: 760px)').width,'var(--bio-photo-width)');
  assert.equal(rule('.biography-page-photo','(max-width: 760px)').margin,'0 calc(2 * var(--bio-outer-gutter) - var(--bio-panel-padding) - var(--bio-panel-end)) .9rem .85rem');
});

test('schedule credits are a separate grid row and homepage button is centered in the header',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const rule=(rules,selector,media)=>rules.find(r=>r.selector===selector&&r.media===media).declarations;
  const card=rule(registry.shared.rules,'.diary-card-with-photo');
  assert.equal(card['grid-template-areas'],'"photo details" "credit details"');
  assert.equal(card['grid-template-rows'],'min-content auto');
  assert.equal(card['grid-template-columns'],'minmax(0, 1.4fr) minmax(0, 2.7fr)');
  assert.equal(rule(registry.shared.rules,'.diary-card-photo,.diary-card-figure figcaption','(max-width: 720px)').width,'66.667%');
  assert.equal(rule(registry.shared.rules,'.diary-card-figure figcaption')['grid-area'],'credit');
  assert.equal(rule(registry.shared.rules,'.diary-card-photo')['grid-area'],'photo');
  const woodbine=registry.themes.find(t=>t.id==='lauren-woodbine');
  assert.equal(rule(woodbine.rules,'.schedule-preview.shell')['padding-top'],'0');
  assert.equal(rule(woodbine.rules,'.schedule-preview .section-heading')['align-items'],'center');
  assert.equal(rule(woodbine.rules,'.schedule-preview .section-heading')['padding-block'],'clamp(1.25rem,2.5vw,2.25rem)');
});

test('header brand adds the configured Mezzo suffix without changing the artist name',()=> {
  const site=JSON.parse(readFileSync(new URL('../config/site.json',import.meta.url),'utf8'));
  assert.equal(site.headerBrandSuffix,'Mezzo');
  assert.equal([site.artist.nameParts.join(' '),site.headerBrandSuffix].join(site.titleSeparator),'Lauren Bagge | Mezzo');
});

test('schedule photos link to original sources and keep licence details off the schedule',()=> {
  const picture=readFileSync(new URL('../components/Picture.tsx',import.meta.url),'utf8');
  const diary=readFileSync(new URL('../components/Diary.tsx',import.meta.url),'utf8');
  const privacy=readFileSync(new URL('../app/(public)/privacy/page.tsx',import.meta.url),'utf8');
  assert.ok(diary.includes('linkToSource displayTreatment'));
  assert.ok(picture.includes('const hideCredit=linkToSource||instagram'));
  assert.ok(picture.includes('image.sourceUrl??attributionUrl'));
  assert.ok(privacy.includes('id="schedule-image-sources"'));
  assert.ok(privacy.includes('href={photo.licenseUrl}'));
});

test('privacy has a discrete footer link and green Woodbine treatment',()=> {
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const site=JSON.parse(readFileSync(new URL('../config/site.json',import.meta.url),'utf8'));
  const woodbine=registry.themes.find(t=>t.id==='lauren-woodbine');
  const rule=(selector)=>woodbine.rules.find(r=>r.selector===selector).declarations;
  assert.equal(site.labels.privacy,'Privacy');
  assert.equal(registry.shared.rules.find(r=>r.selector==='.footer .footer-privacy').declarations['font-size'],'.75rem');
  assert.equal(rule('.inner-page.privacy-page').background,'var(--woodbine)');
  assert.ok(!woodbine.rules.some(r=>r.selector==='body:has(.privacy-page) .instagram-section'));
  const privacy=readFileSync(new URL('../app/(public)/privacy/page.tsx',import.meta.url),'utf8');
  const tracker=readFileSync(new URL('../components/TrafficTracker.tsx',import.meta.url),'utf8');
  assert.ok(privacy.includes('<h2 className="page-subtitle">{labels.privacy}</h2>'));
  assert.ok(privacy.includes('<AnalyticsPrivacyControl/>'));
  assert.ok(privacy.includes('<InstagramPrivacyControl'));
  assert.ok(privacy.includes('<section id="schedule-image-sources"><h3>{labels.scheduleImageSources}</h3>'));
  assert.deepEqual(site.instagramCarousel.excludedPaths,['/privacy']);
  const carousel=readFileSync(new URL('../components/InstagramCarousel.tsx',import.meta.url),'utf8');
  assert.ok(carousel.includes('const pathname=usePathname();'));
  assert.ok(carousel.includes('config.excludedPaths.includes(pathname.replace'));
  assert.ok(carousel.indexOf('return null;\n  return <InstagramFeed config={config}/>;')>=0,'Excluded route never mounts the feed');
  assert.ok(carousel.indexOf('function InstagramFeed')<carousel.indexOf('<Script id="elfsight-platform"'),'Third-party script stays in the conditional feed');

  assert.ok(tracker.includes('!visit.current || browserOptOut() || analyticsOptOut()'));
});


test('desktop body copy increases another point while mobile, titles, controls and credits retain their sizes',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  assert.equal(registry.shared.tokens['--body-copy-step'],'1pt');
  const desktopStep=registry.shared.rules.filter(r=>r.declarations['--body-copy-step']);
  assert.deepEqual(desktopStep,[{selector:':root',declarations:{'--body-copy-step':'2pt'},media:'(min-width: 761px)'}]);
  const copy=registry.shared.rules.find(r=>r.selector.startsWith('.prose > p:not(:has(> button))'));
  assert.equal(copy.declarations['font-size'],'calc(1em + var(--body-copy-step))');
  for(const selector of ['.biography-excerpt > p','.diary-details p:not(.diary-time)','.contact-address > p','.media-slide figcaption p','.prose > ul']) assert.ok(copy.selector.includes(selector));
  const size=(rules,selector)=>rules.find(r=>r.selector===selector).declarations['font-size'];
  assert.equal(size(registry.shared.rules,'.intro'),'calc(clamp(1.1rem, 2vw, 1.45rem) + var(--body-copy-step))');
  assert.equal(size(registry.shared.rules,'.diary-time'),'.9rem');
  assert.equal(size(registry.shared.rules,'.diary-card-figure figcaption'),'.625rem');
  assert.equal(size(registry.shared.rules,'.page-subtitle'),'clamp(1.6rem,3vw,2.6rem)');
  assert.equal(size(registry.shared.rules,'.navigation a'),'.9rem');
  assert.equal(size(registry.shared.rules,'.prose'),'1.05rem','Keep parent sizing unchanged for headings and buttons');
});


test('Biography uses the full navigation label with a compact narrow-screen header',()=>{
  const pages=JSON.parse(readFileSync(new URL('../config/pages.json',import.meta.url),'utf8'));
  const page=pages.find(p=>p.slug==='biography');
  assert.equal(page.label,'Biography');
  assert.equal(page.navigation,true);
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const woodbine=registry.themes.find(t=>t.id==='lauren-woodbine');
  assert.equal(woodbine.rules.find(r=>r.selector==='.navigation,body:has(.home-layout) .navigation'&&r.media==='(max-width: 380px)').declarations.gap,'.3rem .25rem');
  assert.equal(woodbine.rules.find(r=>r.selector==='.header-inner,body:has(.home-layout) .header-inner'&&r.media==='(max-width: 380px)').declarations['padding-inline'],'.75rem');
});

test('Woodbine uses an aligned compact tablet header without changing phone or large desktop rules',()=>{
  const registry=JSON.parse(readFileSync(new URL('../config/designs.json',import.meta.url),'utf8'));
  const t=registry.themes.find(t=>t.id==='lauren-woodbine');
  const media='(min-width: 721px) and (max-width: 1200px)';
  const get=selector=>t.rules.find(r=>r.selector===selector&&r.media===media).declarations;
  const header=get('.header-inner,body:has(.home-layout) .header-inner');
  assert.equal(header['flex-direction'],'row');
  assert.equal(header['align-items'],'center');
  assert.equal(header['justify-content'],'space-between');
  assert.equal(header.padding,'.85rem clamp(1rem,2.3vw,2rem)');
  assert.equal(get('body:has(.home-layout) .header-inner')['padding-block'],'0');
  assert.equal(get('.header .brand')['flex-shrink'],'0');
  assert.equal(get('.header .navigation')['flex-wrap'],'wrap');
  assert.equal(get('.header .navigation')['align-items'],'center');
  assert.equal(get('.header .navigation a')['white-space'],'nowrap');
  assert.equal(get('.header .navigation a[data-nav-contact]')['padding-inline'],'.8rem');
  assert.equal(t.tokens['--hero-header-height'],'94px');
  assert.equal(t.rules.find(r=>r.selector==='.navigation a'&&!r.media).declarations['min-height'],'44px');
  assert.equal(t.rules.find(r=>r.selector==='.navigation a[data-nav-contact]'&&!r.media).declarations['min-height'],'44px');
});
