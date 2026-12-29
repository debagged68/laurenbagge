import { labels, type EventBlock } from '../content/site';

export function diaryItems(blocks: readonly ({type:string} | EventBlock)[]) {
  return blocks.flatMap(b => b.type === 'events' && 'items' in b ? b.items : []);
}
export function upcoming(items: EventBlock['items'], now = new Date()) {
  const today = now.toISOString().slice(0,10);
  return items.filter(event => (event.endDate || event.date) >= today).sort((a,b) => a.date.localeCompare(b.date));
}
export function Diary({items, emptyLabel, compact=false}:{items:EventBlock['items'];emptyLabel:string;compact?:boolean}) {
  if (!items.length) return <p className="diary-empty">{emptyLabel}</p>;
  return <ol className={'diary-list'+(compact?' diary-compact':'')}>{items.map((event,i)=>{
    const date = new Date(event.date+'T12:00:00Z');
    const month = date.toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'});
    const day = date.toLocaleDateString('en-GB',{day:'numeric',timeZone:'UTC'});
    const year = date.toLocaleDateString('en-GB',{year:'numeric',timeZone:'UTC'});
    return <li className="diary-event" key={event.title+event.date+i}>
      <time dateTime={event.date} className="diary-date"><span>{month}</span><strong>{day}</strong><span>{year}</span></time>
      <div className="diary-details">
        <h3>{event.title}</h3>
        <p className="diary-time">{event.dateLabel || date.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}{event.startTime?' · '+event.startTime:''}{event.endTime?' – '+event.endTime:''}</p>
        <p>{[event.role,event.venue,event.location].filter(Boolean).join(' · ')}</p>
        {!compact&&event.description&&<p className="diary-description">{event.description}</p>}
      </div>
      {event.url&&<a className="diary-link button" href={event.url}>{labels.performanceDetails}</a>}
    </li>;
  })}</ol>;
}
