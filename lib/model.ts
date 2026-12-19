export const TIME_ZONE="Europe/Rome";
export const STATUSES={work:"Lavoro",rest:"Riposo",sick:"Malattia",leave:"Permesso",vacation:"Ferie"} as const;
export type Status=keyof typeof STATUSES;
export interface Span {start:string;end:string|null}
export interface WorkDay {user_id:string;work_date:string;store:string;status:Status;intervals:Span[];notes:string;updated_at:string;}
export interface Profile {user_id:string;employee_name:string}
export function localDate(d=new Date()){return new Intl.DateTimeFormat("en-CA",{timeZone:TIME_ZONE,year:"numeric",month:"2-digit",day:"2-digit"}).format(d)}
export function localTime(d:string|Date){return new Intl.DateTimeFormat("it-IT",{timeZone:TIME_ZONE,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(d))}
export function romeDateTime(day:string,time:string):string {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error("Data o orario non valido.");
 const guess=Date.parse(day+"T"+time+":00Z");
 // Rome has UTC+1 or UTC+2; pick the earlier occurrence in the autumn repeated hour.
 for(const offset of [2,1]){const d=new Date(guess-offset*3600000);if(Number.isFinite(d.getTime())&&localDate(d)===day&&localTime(d)===time)return d.toISOString()}
 throw Error("Orario inesistente per il cambio dell'ora.");
}
export function addDays(day:string,n:number){const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function minutes(spans:Span[]){return spans.reduce((sum,s)=>sum+(s.end?Math.max(0,Math.round((Date.parse(s.end)-Date.parse(s.start))/60000)):0),0)}
export function fmtMinutes(n:number){return `${Math.floor(n/60)}h ${String(n%60).padStart(2,"0")}m`}
export function clockMinutes(n:number){return `${Math.floor(n/60)}:${String(n%60).padStart(2,"0")}`}
export function isOpen(day:WorkDay){return day.intervals.some(s=>s.end===null)}
export function dateLabel(day:string){return new Intl.DateTimeFormat("it-IT",{timeZone:"UTC",weekday:"short",day:"2-digit",month:"2-digit",year:"2-digit"}).format(new Date(day+"T12:00:00Z"))}
export function monthLabel(month:string){return new Intl.DateTimeFormat("it-IT",{timeZone:"UTC",month:"long",year:"numeric"}).format(new Date(month+"-01T12:00:00Z"))}
export function monthDates(month:string){const [y,m]=month.split("-").map(Number);const n=new Date(Date.UTC(y,m,0)).getUTCDate();return Array.from({length:n},(_,i)=>month+"-"+String(i+1).padStart(2,"0"))}
export function monthStep(month:string,step:number){const [y,m]=month.split("-").map(Number);return new Date(Date.UTC(y,m-1+step,1)).toISOString().slice(0,7)}
export function sunday(day:string){return new Date(day+"T12:00:00Z").getUTCDay()===0}
export function spanEndText(s:Span,day:string){return s.end?localTime(s.end)+(localDate(new Date(s.end))!==day?" (+1g)":""):"—"}
export function reportDays(days:WorkDay[],month:string){const byDate=new Map(days.map(d=>[d.work_date,d]));return monthDates(month).map(date=>({date,day:byDate.get(date)??null,minutes:minutes(byDate.get(date)?.intervals??[])}))}
export function validateSpans(spans:Span[],day:string){let prior=-Infinity;for(let i=0;i<spans.length;i++){const s=spans[i],a=Date.parse(s.start),b=s.end?Date.parse(s.end):null;if(!Number.isFinite(a)||localDate(new Date(a))!==day||a<prior||b!==null&&(!Number.isFinite(b)||b<a||b-a>24*3600000)||b===null&&i!==spans.length-1)throw Error("Controlla gli orari: devono essere ordinati, non sovrapposti e con una sola entrata aperta.");prior=b??Infinity}return spans}

export type PunchField="start"|"end";
export interface PunchTarget {day:WorkDay;index:number;field:PunchField;time:string}
export interface PunchCorrection {id:string;work_date:string;span_index:number;field:PunchField;old_time:string;new_time:string;corrected_at:string}
export function punchTarget(day:WorkDay,index:number,field:PunchField):PunchTarget|null{const time=day.intervals[index]?.[field];return time?{day,index,field,time}:null}
export function latestPunch(days:WorkDay[],today:string):PunchTarget|null{
 let latest:PunchTarget|null=null;
 for(const day of days){for(let i=0;i<day.intervals.length;i++)for(const field of ["start","end"] as const){const target=punchTarget(day,i,field);if(!target)continue;if(localDate(new Date(target.time))!==today&&!(field==="start"&&day.intervals[i].end===null))continue;if(!latest||Date.parse(target.time)>=Date.parse(latest.time))latest=target;}}
 return latest;
}
export function correctedPunchTime(target:PunchTarget,time:string){if(time===localTime(target.time))return target.time;const value=romeDateTime(localDate(new Date(target.time)),time);const spans=target.day.intervals.map((s,i)=>i===target.index?{...s,[target.field]:value}:s);validateSpans(spans,target.day.work_date);return value}
