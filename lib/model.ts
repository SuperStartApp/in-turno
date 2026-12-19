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

export type StatsPeriod="month"|"year";
export function periodBounds(period:string,mode:StatsPeriod,today:string){
 const start=mode==="month"?period+"-01":period+"-01-01";
 const end=mode==="month"?monthDates(period).at(-1)!:period+"-12-31";
 return {start,end:end>today?today:end};
}
export function nationalHoliday(day:string){
 const year=Number(day.slice(0,4)),md=day.slice(5);
 if(["01-01","01-06","04-25","05-01","06-02","08-15","11-01","12-08","12-25","12-26"].includes(md)||year>=2026&&md==="10-04")return true;
 // Gregorian Easter (Meeus/Jones/Butcher); Easter and Easter Monday.
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),date=(h+l-7*m+114)%31+1;
 const easter=String(year).padStart(4,"0")+"-"+String(month).padStart(2,"0")+"-"+String(date).padStart(2,"0");
 return day===easter||day===addDays(easter,1);
}
export function workStatistics(days:WorkDay[],period:string,mode:StatsPeriod,today:string){
 const {start,end}=periodBounds(period,mode,today);
 const selected=days.filter(d=>d.work_date>=start&&d.work_date<=end);
 const work=selected.filter(d=>d.status==="work").map(day=>({day,minutes:minutes(day.intervals)})).filter(r=>r.minutes>0);
 const total=work.reduce((a,r)=>a+r.minutes,0);
 const weekdays=(n:number)=>work.filter(r=>new Date(r.day.work_date+"T12:00Z").getUTCDay()===n);
 const sundays=weekdays(0),saturdays=weekdays(6),holidays=work.filter(r=>nationalHoliday(r.day.work_date));
 const sum=(rows:typeof work)=>rows.reduce((a,r)=>a+r.minutes,0);
 const stores=new Map<string,{name:string;minutes:number;days:number}>();
 for(const r of work){const name=r.day.store.trim()||"Non indicato",key=name.toLocaleLowerCase("it-IT");const s=stores.get(key)??{name,minutes:0,days:0};s.minutes+=r.minutes;s.days++;stores.set(key,s)}
 const trend:{label:string;minutes:number}[]=[];
 if(mode==="month"){
  let from=start;
  while(from<=end){const day=new Date(from+"T12:00Z").getUTCDay(),weekEnd=addDays(from,(7-day)%7),to=weekEnd>end?end:weekEnd;trend.push({label:from.slice(8)+"–"+to.slice(8),minutes:sum(work.filter(r=>r.day.work_date>=from&&r.day.work_date<=to))});from=addDays(to,1)}
 }else{
  for(let i=1;i<=12;i++){const month=period+"-"+String(i).padStart(2,"0");if(month>end.slice(0,7))break;trend.push({label:new Intl.DateTimeFormat("it-IT",{month:"short",timeZone:"UTC"}).format(new Date(month+"-01T12:00Z")),minutes:sum(work.filter(r=>r.day.work_date.startsWith(month)))})}
 }
 const prev=mode==="month"?monthStep(period,-1):String(Number(period)-1);
 const prevStart=mode==="month"?prev+"-01":prev+"-01-01";
 const fullEnd=mode==="month"?monthDates(prev).at(-1)!:prev+"-12-31";
 let prevEnd=fullEnd;
 // For a period still in progress, compare the same calendar days, clamped to the previous period.
 if(mode==="month"&&period===today.slice(0,7)){prevEnd=prev+"-"+String(Math.min(Number(today.slice(8)),Number(fullEnd.slice(8)))).padStart(2,"0")}
 if(mode==="year"&&period===today.slice(0,4)){const pm=prev+today.slice(4,7);prevEnd=pm+"-"+String(Math.min(Number(today.slice(8)),monthDates(pm).length)).padStart(2,"0")}
 const previous=days.filter(d=>d.work_date>=prevStart&&d.work_date<=prevEnd);
 const previousTotal=previous.filter(d=>d.status==="work").reduce((a,d)=>a+minutes(d.intervals),0);
 return {start,end,total,worked:work.length,average:work.length?Math.round(total/work.length):0,rest:selected.filter(d=>d.status==="rest").length,sick:selected.filter(d=>d.status==="sick").length,leave:selected.filter(d=>d.status==="leave").length,vacation:selected.filter(d=>d.status==="vacation").length,split:work.filter(r=>r.day.intervals.filter(s=>minutes([s])>0).length>=2).length,sundays:sundays.length,sundayMinutes:sum(sundays),saturdays:saturdays.length,saturdayMinutes:sum(saturdays),holidays:holidays.length,holidayMinutes:sum(holidays),open:selected.filter(isOpen).length,recorded:selected.length,top:work.sort((a,b)=>b.minutes-a.minutes||a.day.work_date.localeCompare(b.day.work_date)).slice(0,5),stores:[...stores.values()].sort((a,b)=>b.minutes-a.minutes||a.name.localeCompare(b.name,"it")),trend,previous:{start:prevStart,end:prevEnd,total:previousTotal,available:previous.length>0,delta:total-previousTotal}};
}
