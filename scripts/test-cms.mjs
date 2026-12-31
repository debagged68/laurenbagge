import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
const dir=mkdtempSync(join(tmpdir(),'lauren-cms-'));
after(()=>rmSync(dir,{recursive:true,force:true}));
const result=spawnSync(process.execPath,['node_modules/typescript/bin/tsc','--module','commonjs','--moduleResolution','node','--resolveJsonModule','--esModuleInterop','--skipLibCheck','--target','es2020','--outDir',dir,'lib/cms/model.ts','lib/cms/traffic-model.ts','lib/cms/enquiry-model.ts','lib/instagram.ts','lib/diary.ts','lib/venue-photos.ts','lib/media-carousel.ts','content/design.ts'],{encoding:'utf8'});
assert.equal(result.status,0,result.stdout+result.stderr);
const require=createRequire(import.meta.url);
const model=require(join(dir,'lib/cms/model.js'));
const traffic=require(join(dir,'lib/cms/traffic-model.js'));
test('fixed registry is not editable, initial photography stays draft',()=>{
  const h=model.seedRecord('home');
  assert.equal(h.version,0); assert.equal(h.published.hero,null);
  assert.equal(model.canPublish(h.draft),false);
  assert.throws(()=>model.validateContent('page-not-in-registry',{}));
  const validated=model.validateContent('biography',{...model.seedPage('biography'),title:'Changed',slug:'new',navigation:false});
  assert.ok(!('title' in validated));assert.ok(!('slug' in validated));assert.ok(!('navigation' in validated));
});
test('owner content validation prevents unsafe link schemes and unapproved media',()=>{
  const home={...model.seedHome,hero:null,socialImage:null,contactLinks:[{label:'Email',url:'mailto:artist@example.com'},{label:'WhatsApp',url:'https://wa.me/441234567890'}]};
  assert.equal(model.validateContent('home',home).contactLinks.length,2);
  assert.throws(()=>model.validateContent('home',{...home,contactLinks:[{label:'Unsafe',url:'javascript:alert(1)'}]}));
  assert.throws(()=>model.validateContent('home',{...home,hero:{src:'/api/media/not-a-photo',alt:'Portrait',width:100,height:100,credit:'Approved'}}));
  assert.throws(()=>model.validateContent('home',{...home,hero:{src:'/images/portrait.jpg',alt:'Portrait',width:100,height:100,reviewOnly:false}}));
  assert.equal(model.canPublish({...home,hero:{...model.seedHome.hero,reviewOnly:true}}),false);
});
test('referral attribution prioritises valid tags and strips full referrer paths',()=>{
  assert.deepEqual(traffic.sourceFor('https://www.google.com/search?q=private','https://lauren.example','instagram','recital'),{source:'instagram',campaign:'recital'});
  assert.deepEqual(traffic.sourceFor('https://www.google.com/search?q=private','https://lauren.example',null,null),{source:'google.com',campaign:''});
  assert.equal(traffic.sourceFor('https://lauren.example/biography','https://lauren.example',null,null).source,'direct-unknown');
  assert.equal(traffic.channelFor('https://wa.me/441234567890'),'whatsapp');assert.equal(traffic.channelFor('mailto:artist@example.com'),'email');assert.equal(traffic.channelFor('https://www.instagram.com/artist/'),'social');assert.equal(traffic.channelFor('https://instagram.com.evil.example/'),null);
});
test('funnel deduplicates events, distinguishes views from visits and attributes pages by source',()=>{
  const id1='11111111-1111-1111-1111-111111111111',id2='22222222-2222-2222-2222-222222222222';
  const e=(id,visit,kind,path,source,at)=>({id,visit,kind,path,source,campaign:'',at});
  const rows=[e('a',id1,'page','/','instagram','2026-01-01T00:00:00Z'),e('b',id1,'page','/contact','instagram','2026-01-01T00:00:01Z'),e('c',id1,'email','/contact','instagram','2026-01-01T00:00:02Z'),e('d',id1,'whatsapp','/contact','instagram','2026-01-01T00:00:03Z'),e('e',id2,'page','/biography','google.com','2026-01-01T00:00:04Z')];
  const stats=traffic.summarize([...rows,rows[0]]);
  assert.equal(stats.visits,2);assert.equal(stats.views,3);assert.equal(stats.contactVisits,1);assert.equal(stats.convertedVisits,1);assert.equal(stats.conversionRate,.5);
  assert.deepEqual(stats.channels,{email:1,whatsapp:1,social:0,form:0});assert.equal(stats.breakdown.find(x=>x.label==='instagram').rate,1);assert.equal(stats.pagesBySource.find(x=>x.source==='instagram').pages.length,2);
  assert.equal(traffic.validateTraffic({id:id1,visit:id2,kind:'page',path:'/content-manager',source:'direct'},['/']),null);
});

const enquiry=require(join(dir,"lib/cms/enquiry-model.js"));
test("enquiry form validates and rejects bot trap",()=>{const ok={name:"Visitor",email:"visitor@example.com",subject:"Booking",message:"Hello"};assert.deepEqual(enquiry.validateEnquiry(ok),ok);assert.equal(enquiry.validateEnquiry({...ok,email:"bad"}),null);assert.equal(enquiry.validateEnquiry({...ok,website:"bot"}),null);});

test('homepage text publishing preserves approved images and never exposes new draft photos',()=>{
  const initial=model.seedRecord('home');
  const edited={...initial.draft,homeIntro:'Updated introduction'};
  const result=model.publishHome(edited,initial.published);
  assert.equal(result.published.homeIntro,'Updated introduction');
  assert.equal(result.published.hero,null);
  assert.equal(result.previewSeedHero,true);
  const approved={...initial.draft.hero,reviewOnly:false,credit:'Photographer'};
  const old={...initial.published,hero:approved};
  const newPhoto={...initial.draft.hero,src:'/api/media/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.webp'};
  const deferred=model.publishHome({...edited,hero:newPhoto},old);
  assert.deepEqual(deferred.published.hero,approved);
  assert.equal(deferred.previewSeedHero,false);
  assert.equal(model.publishHome({...edited,hero:null},old).published.hero,null);
  assert.equal(model.publishHome({...edited,hero:approved},old).published.hero,approved);
});

test('Instagram carousel only includes valid post links and deduplicates images',()=>{
  const {instagramPhotos}=require(join(dir,'lib/instagram.js'));
  const photo={src:'/images/a.jpg',alt:'A',width:300,height:300,sourceUrl:'https://www.instagram.com/laurenbagge/p/example/'};
  const page={slug:'photos',image:photo,blocks:[{type:'gallery',images:[photo,{...photo,src:'/images/b.jpg',sourceUrl:'https://instagram.com/p/another/'},{...photo,src:'/images/c.jpg',sourceUrl:'https://instagram.com.evil.test/p/no/'},{...photo,src:'/images/d.jpg',sourceUrl:'https://instagram.com/laurenbagge/'}]}]};
  assert.deepEqual(instagramPhotos([page],'photos').map(p=>p.src),['/images/a.jpg','/images/b.jpg']);
});

const design=require(join(dir,'content/design.js'));
test('owner can publish only registered designs; Woodbine is the default',()=>{
  assert.equal(design.designSettings.defaultDesign,'lauren-woodbine');
  assert.equal(design.designSettings.showPicker,false);
  assert.ok(design.designs.every(theme=>design.isDesignId(theme.id)));
  assert.equal(design.isDesignId('unregistered'),false);
  assert.equal(design.isDesignId({id:'lauren-woodbine'}),false);
});

test('media carousel preserves captions and rejects more than 30 images across blocks',()=>{
  const photo={src:'/images/portrait.jpg',alt:'Portrait',width:640,height:480,credit:'Photographer',caption:'Recital'};
  const base=model.seedPage('media');
  assert.equal(base.subtitle,'Photography');
  assert.equal(model.validateContent('media',{...base,subtitle:'Performance photographs'}).subtitle,'Performance photographs');
  const data=model.validateContent('media',{...base,blocks:[{type:'gallery',images:Array.from({length:30},()=>photo)}]});
  assert.equal(model.mediaPhotos(data).length,30);
  assert.equal(model.mediaPhotos(data)[0].caption,'Recital');
  assert.throws(()=>model.validateContent('media',{...data,image:photo}),/maximum of 30/);
  assert.deepEqual(model.mediaPhotos({...base,blocks:[{type:'photo',image:photo,caption:'Legacy caption'}]}).map(p=>p.caption),['Legacy caption']);
});
test('schedule event photographs are subject to approval and valid date ranges',()=>{
  const photo={src:'/images/event.jpg',alt:'Event',width:640,height:480,reviewOnly:true};
  const item={title:'Recital',date:'2027-01-01',dateLabel:'',venue:'',location:'',image:photo,description:'Programme',url:'https://example.com'};
  const data=model.validateContent('schedule',{...model.seedPage('schedule'),blocks:[{type:'events',items:[item]}]});
  assert.equal(model.contentPhotos(data).length,1);
  assert.equal(model.canPublish(data),false);
  assert.throws(()=>model.validateContent('schedule',{...model.seedPage('schedule'),blocks:[{type:'events',items:[{...item,endDate:'2026-12-31'}]}]}),/End date/);
});

test('past engagement date uses London calendar day and end date for multi-day engagements',()=>{
  const {isPast,upcoming}=require(join(dir,'lib/diary.js'));
  const event={title:'Concert',date:'2027-06-03',dateLabel:'',venue:'',location:''};
  const now=new Date('2027-06-03T23:30:00Z');
  assert.equal(isPast(event,now),true);
  assert.equal(isPast({...event,endDate:'2027-06-04'},now),false);
  assert.equal(upcoming([event,{...event,date:'2027-06-04'}],now).length,1);
});

test('home biography photo can be selected, removed or left on automatic without disclosing drafts',()=>{
  const photo={src:'/api/media/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.webp',alt:'Biography portrait',width:640,height:480,credit:'Photographer',reviewOnly:false};
  const initial=model.seedRecord('home');
  const legacy=model.validateContent('home',initial.draft);
  assert.equal(legacy.biographyPhoto,undefined);
  const draft=model.validateContent('home',{...initial.draft,biographyPhoto:photo});
  const approved=model.publishHome(draft,initial.published).published;
  assert.equal(approved.biographyPhoto.src,photo.src);
  assert.ok(model.contentPhotos(approved).some(p=>p.src===photo.src));
  const replacement={...photo,src:'/api/media/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.webp',reviewOnly:true};
  const unpublished=model.publishHome({...draft,biographyPhoto:replacement},approved).published;
  assert.deepEqual(unpublished.biographyPhoto,approved.biographyPhoto);
  assert.equal(model.publishHome({...draft,biographyPhoto:replacement},initial.published).published.biographyPhoto,undefined);
  assert.equal(model.publishHome({...draft,biographyPhoto:null},approved).published.biographyPhoto,null);
  assert.equal(model.publishHome({...draft,biographyPhoto:undefined},approved).published.biographyPhoto,undefined);
});

test('biography preserves entered paragraph spacing, subheading and approved side photograph',()=>{
  const intro='First paragraph.\n\nSecond paragraph.\n\n\n  Indented line.\nLast line.';
  const paragraphs=['First line\nSecond line','\n  Next paragraph  ',''];
  const photo={src:'/api/media/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.webp',alt:'Biography photograph',width:640,height:480,credit:'Photographer',reviewOnly:false};
  const result=model.validateContent('biography',{...model.seedPage('biography'),subtitle:'About Lauren',intro,image:photo,blocks:[{type:'text',paragraphs}]});
  assert.equal(result.subtitle,'About Lauren');
  assert.equal(result.intro,intro);
  assert.deepEqual(result.blocks[0].paragraphs,paragraphs);
  assert.equal(model.contentPhotos(result)[0].src,photo.src);
  assert.equal(model.canPublish(result),true);
  assert.equal(model.validateContent('biography',model.seedPage('biography')).subtitle,'About Lauren');
  assert.equal(model.validateContent('biography',{...model.seedPage('biography'),subtitle:''}).subtitle,'');
});

test('optional photo subject titles survive validation and publishing for every photo slot',()=>{
  const photo={src:'/images/portrait.jpg',alt:'Portrait',width:640,height:480,credit:'Photographer',subjectTitle:'  Recital portrait  '};
  const home=model.validateContent('home',{...model.seedHome,hero:photo,socialImage:photo,biographyPhoto:photo});
  const published=model.publishHome(home,null).published;
  assert.equal(model.contentPhotos(published).length,3);
  assert.ok(model.contentPhotos(published).every(x=>x.subjectTitle==='Recital portrait'));
  const item={title:'Recital',date:'2027-01-01',dateLabel:'',venue:'',location:'',image:photo};
  const page=model.validateContent('biography',{...model.seedPage('biography'),image:photo,blocks:[{type:'photo',image:photo},{type:'gallery',images:[photo]},{type:'events',items:[item]}]});
  assert.equal(model.contentPhotos(page).length,4);
  assert.ok(model.contentPhotos(page).every(x=>x.subjectTitle==='Recital portrait'));
  const gallery=model.validateContent('media',{...model.seedPage('media'),blocks:[{type:'gallery',images:[photo]}]});
  assert.equal(model.mediaPhotos(gallery)[0].subjectTitle,'Recital portrait');
  assert.equal(model.validateContent('biography',{...model.seedPage('biography'),image:{...photo,subjectTitle:''}}).image.subjectTitle,undefined);
  assert.throws(()=>model.validateContent('biography',{...model.seedPage('biography'),image:{...photo,subjectTitle:'x'.repeat(151)}}));
});


test('media scrolling uses horizontal geometry on desktop and vertical geometry on mobile',()=>{
  const {mediaScrollMetrics,mediaScrollTarget}=require(join(dir,'lib/media-carousel.js'));
  const track={scrollLeft:240,clientWidth:600,scrollWidth:1700,scrollTop:320,clientHeight:450,scrollHeight:1500};
  const desktop=mediaScrollMetrics(track,false),mobile=mediaScrollMetrics(track,true);
  assert.deepEqual(desktop,{position:240,viewport:600,extent:1700});
  assert.deepEqual(mobile,{position:320,viewport:450,extent:1500});
  assert.equal(mediaScrollTarget([0,320,810,1300],mobile.position,mobile.extent-mobile.viewport,1),810);
  assert.equal(mediaScrollTarget([0,320,810,1300],mobile.position,mobile.extent-mobile.viewport,-1),0);
  assert.equal(mediaScrollTarget([0,320,810,1300],810,mobile.extent-mobile.viewport,1),1050);
});
test('media navigation advances by actual variable-width slide positions and clamps to each end',()=>{
  const {mediaScrollTarget}=require(join(dir,'lib/media-carousel.js'));
  const starts=[0,240,720,1040,1350];
  assert.equal(mediaScrollTarget(starts,0,1100,1),240);
  assert.equal(mediaScrollTarget(starts,240,1100,1),720);
  assert.equal(mediaScrollTarget(starts,720,1100,-1),240);
  assert.equal(mediaScrollTarget(starts,1040,1100,1),1100);
  assert.equal(mediaScrollTarget(starts,1100,1100,-1),1040);
  assert.equal(mediaScrollTarget(starts,0,1100,-1),0);
});

test('venue photographs match verified venues, preserve owner overrides and can be removed',()=>{
  const {eventPhoto,suggestedVenuePhoto,isVenuePhoto}=require(join(dir,'lib/venue-photos.js'));
  const event={title:'Concert',date:'2027-01-01',dateLabel:'',venue:'Wigmore Hall',location:'London'};
  const photo=eventPhoto(event);
  assert.equal(photo.src,'/images/venues/wigmore-hall.jpg');
  assert.equal(photo.licenseUrl,'https://creativecommons.org/licenses/by-sa/2.5/');
  assert.ok(isVenuePhoto(photo));
  assert.equal(suggestedVenuePhoto({...event,venue:'Company',location:'Royal College of Music, London'}).src,'/images/venues/royal-college-of-music.jpg');
  assert.equal(eventPhoto({...event,venue:'Heritage Opera',location:'Burrington'}),undefined);
  const mansfield=eventPhoto({...event,title:'Mansfield Park',venue:'Heritage Opera',location:'Burrington'});
  assert.equal(mansfield.src,'/images/venues/boughton-house.jpg');
  assert.equal(mansfield.subjectTitle,undefined);
  assert.equal(mansfield.licenseUrl,'https://creativecommons.org/licenses/by-sa/2.0/');
  assert.equal(eventPhoto({...event,title:'Mansfield Park',venue:'Different Company',location:'Burrington'}),undefined);
  assert.equal(eventPhoto({...event,title:'Mansfield Park',venue:'Heritage Opera',location:'Wigmore Hall'}).src,'/images/venues/wigmore-hall.jpg');
  assert.equal(eventPhoto({...event,venue:'London Philharmonia',location:'Trianon Convention Centre, Mauritius'}).src,'/images/venues/philharmonia-orchestra.jpg');
  assert.equal(eventPhoto({...event,role:'London Philharmonia',venue:'Trianon Convention Centre',location:'Mauritius'}).src,'/images/venues/philharmonia-orchestra.jpg');
  assert.equal(eventPhoto({...event,venue:'London Philharmonia',location:'Wigmore Hall'}).src,'/images/venues/wigmore-hall.jpg');
  assert.equal(eventPhoto({...event,venue:'London Philharmonic Orchestra',location:'Unknown'}),undefined);
  assert.equal(eventPhoto({...event,useVenuePhoto:false}),undefined);
  const owner={...photo,src:'/images/owner.jpg'};
  assert.equal(eventPhoto({...event,image:owner}),owner);
  const data=model.validateContent('schedule',{...model.seedPage('schedule'),blocks:[{type:'events',items:[{...event,useVenuePhoto:false},{...event,image:photo}]}]});
  assert.equal(data.blocks[0].items[0].useVenuePhoto,false);
  assert.equal(data.blocks[0].items[1].image.licenseUrl,photo.licenseUrl);
});

test('enquiry replies open Gmail web compose with the correct account and encoded recipient and subject',()=>{
  const url=new URL(enquiry.gmailReplyUrl('visitor+booking@example.com','Recital & rehearsal?','laurenbagge@gmail.com'));
  assert.equal(url.origin,'https://mail.google.com');
  assert.equal(url.pathname,'/mail/');
  assert.equal(url.searchParams.get('view'),'cm');
  assert.equal(url.searchParams.get('fs'),'1');
  assert.equal(url.searchParams.get('authuser'),'laurenbagge@gmail.com');
  assert.equal(url.searchParams.get('to'),'visitor+booking@example.com');
  assert.equal(url.searchParams.get('su'),'Re: Recital & rehearsal?');
});
