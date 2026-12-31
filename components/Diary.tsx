import { labels, type EventBlock } from '../content/site';
import { visiblePhoto } from '../lib/site';
import { formatEventDate, isPast, upcoming } from '../lib/diary';
import { eventPhoto } from '../lib/venue-photos';
import { Picture } from './Picture';

export { upcoming };
export function diaryItems(blocks: readonly ({type:string} | EventBlock)[]) {
  return blocks.flatMap(b => b.type === 'events' && 'items' in b ? b.items : []);
}
export function Diary({items, emptyLabel, compact=false}:{items:EventBlock['items'];emptyLabel:string;compact?:boolean}) {
  if (!items.length) return emptyLabel ? <p className="diary-empty">{emptyLabel}</p> : null;
  return <ol className={'diary-list'+(compact?' diary-compact':' diary-cards')}>{items.map((event,i)=>{
    const date = new Date(event.date+'T12:00:00Z');
    const month = date.toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'});
    const day = date.toLocaleDateString('en-GB',{day:'numeric',timeZone:'UTC'});
    const year = date.toLocaleDateString('en-GB',{year:'numeric',timeZone:'UTC'});
    const past = isPast(event);
    const image = visiblePhoto(eventPhoto(event));
    const dateRange = <><time dateTime={event.date}>{formatEventDate(event.date)}</time>{event.endDate&&event.endDate!==event.date&&<> – <time dateTime={event.endDate}>{formatEventDate(event.endDate)}</time></>}</>;
    const badge = <div className={'diary-card-date'+(past?' diary-date-past':'')}>{past?<del>{dateRange}</del>:dateRange}</div>;
    const details = <div className="diary-details">
      <h3>{event.title}</h3>
      <p className="diary-time">{event.dateLabel || formatEventDate(event.date)+(event.endDate&&event.endDate!==event.date?' – '+formatEventDate(event.endDate):'')}{event.startTime?' · '+event.startTime:''}{event.endTime?' – '+event.endTime:''}</p>
      {[event.role,event.venue,event.location].some(Boolean)&&<p>{[event.role,event.venue,event.location].filter(Boolean).join(' · ')}</p>}
      {!compact&&event.description&&<p className="diary-description">{event.description}</p>}
      {!compact&&event.url&&<a className="diary-link button" href={event.url}>Visit event website <span aria-hidden="true">↗</span></a>}
    </div>;
    return compact ? <li className="diary-event" key={event.title+event.date+i}>
      <time dateTime={event.date} className="diary-date"><span>{month}</span><strong>{day}</strong><span>{year}</span></time>
      {details}
    </li> : <li className={'diary-card'+(image?' diary-card-with-photo':'')} key={event.title+event.date+i}>
      {image?<Picture image={image} sizes="(max-width: 720px) 50vw, 23vw" linkToSource displayTreatment={labels.schedulePhotoTreatment} figureClassName="diary-card-figure" frameClassName="diary-card-photo" overlay={badge}/>:badge}
      {details}
    </li>;
  })}</ol>;
}
