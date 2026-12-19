"use client";
import {useState,useMemo, type ReactNode} from "react";
import {CalendarDays,Timer,CalendarOff,Sun,ChartNoAxesColumn,Clock3,Store,FileText,ChevronLeft,ChevronRight,CalendarCheck,Split,Star} from "lucide-react";
import {WorkDay,StatsPeriod,workStatistics,fmtMinutes,monthLabel,monthStep,dateLabel} from "../lib/model";

function Metric({icon,label,value,detail}:{icon:ReactNode;label:string;value:string|number;detail?:string}){
 return <div className="card stat-metric">{icon}<strong>{value}</strong><span>{label}</span>{detail&&<small>{detail}</small>}</div>
}
function Bar({label,value,max,detail}:{label:string;value:number;max:number;detail?:string}){
 return <div className="stat-bar-row"><div className="stat-bar-label"><span>{label}{detail&&<small>{detail}</small>}</span><strong>{fmtMinutes(value)}</strong></div><div className="stat-track" aria-hidden="true"><div style={{width:Math.max(0,max?value/max*100:0)+"%"}}/></div></div>
}
export default function Statistics({days,today,name,onEdit}:{days:WorkDay[];today:string;name:string;onEdit:(date:string)=>void}){
 const [mode,setMode]=useState<StatsPeriod>("month"),[month,setMonth]=useState(today.slice(0,7)),[year,setYear]=useState(today.slice(0,4)),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const period=mode==="month"?month:year;
 const s=useMemo(()=>workStatistics(days,period,mode,today),[days,period,mode,today]);
 const oldest=days.reduce((a,d)=>d.work_date<a?d.work_date:a,today),min=oldest.slice(0,mode==="month"?7:4);
 const current=today.slice(0,mode==="month"?7:4);
 function step(n:number){if(mode==="month")setMonth(m=>monthStep(m,n));else setYear(y=>String(Number(y)+n))}
 async function pdf(){setBusy(true);setError("");try{const {exportStatisticsPdf}=await import("../lib/export");await exportStatisticsPdf(s,period,mode,name)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 const title=mode==="month"?monthLabel(month):year,max=Math.max(0,...s.trend.map(r=>r.minutes));
 return <div className="statistics"><section className="card stat-period"><div className="section-title"><h2>Il mio lavoro</h2><button className="secondary stat-pdf" disabled={busy} onClick={pdf}><FileText size={17}/>{busy?"PDF…":"PDF"}</button></div><div className="stat-toggle" role="group" aria-label="Periodo delle statistiche"><button aria-pressed={mode==="month"} onClick={()=>setMode("month")}>Mese</button><button aria-pressed={mode==="year"} onClick={()=>setMode("year")}>Anno</button></div><div className="month-nav"><button className="icon-btn" aria-label="Periodo precedente" disabled={period<=min} onClick={()=>step(-1)}><ChevronLeft/></button><h2>{title}</h2><button className="icon-btn" aria-label="Periodo successivo" disabled={period>=current} onClick={()=>step(1)}><ChevronRight/></button></div><p className="muted small stat-dates">{dateLabel(s.start)} — {dateLabel(s.end)}</p>{error&&<p role="alert" className="error">{error}</p>}</section>
 {s.open>0&&<p className="warning">Ci sono {s.open} giornate con entrate aperte: si contano soltanto gli intervalli chiusi.</p>}
 {s.recorded===0&&<p className="card muted">Nessuna giornata registrata in questo periodo.</p>}
 <div className="stat-metrics">
 <Metric icon={<Timer size={21}/>} value={fmtMinutes(s.total)} label="Ore effettive"/>
 <Metric icon={<CalendarCheck size={21}/>} value={s.worked} label="Giornate lavorate"/>
 <Metric icon={<Clock3 size={21}/>} value={fmtMinutes(s.average)} label="Media giornaliera"/>
 <Metric icon={<Star size={21}/>} value={s.top[0]?fmtMinutes(s.top[0].minutes):"—"} label="Giornata più intensa" detail={s.top[0]?dateLabel(s.top[0].day.work_date):undefined}/>
 <Metric icon={<Sun size={21}/>} value={s.sundays} label="Domeniche lavorate" detail={fmtMinutes(s.sundayMinutes)}/>
 <Metric icon={<CalendarDays size={21}/>} value={s.saturdays} label="Sabati lavorati" detail={fmtMinutes(s.saturdayMinutes)}/>
 <Metric icon={<CalendarOff size={21}/>} value={s.rest} label="Riposi registrati"/>
 <Metric icon={<Split size={21}/>} value={s.split} label="Giorni con turni spezzati"/>
 <Metric icon={<Sun size={21}/>} value={s.holidays} label="Festività nazionali lavorate" detail={fmtMinutes(s.holidayMinutes)}/>
 </div>
 <section className="card stat-section"><h2><ChartNoAxesColumn size={21}/> {mode==="month"?"Andamento settimanale":"Andamento mensile"}</h2>{s.trend.map(r=><Bar key={r.label} label={r.label} value={r.minutes} max={max}/>)}<p className="muted small">Ore attribuite alla data di entrata del turno.</p></section>
 <section className="card stat-section"><h2>Confronto {mode==="month"?"con il mese precedente":"con l’anno precedente"}</h2><p className="muted small">{dateLabel(s.previous.start)} — {dateLabel(s.previous.end)}</p>{s.previous.available&&s.recorded>0?<><div className="stat-compare"><div><small>Periodo selezionato</small><strong>{fmtMinutes(s.total)}</strong></div><div><small>Periodo precedente</small><strong>{fmtMinutes(s.previous.total)}</strong></div></div><p className="stat-delta">{s.previous.delta===0?"Stesso totale":(s.previous.delta>0?"+":"−")+fmtMinutes(Math.abs(s.previous.delta))}</p></>:<p className="muted">Dati insufficienti per il confronto.</p>}</section>
 <section className="card stat-section"><h2><Store size={21}/> Ore per negozio</h2>{s.stores.length?s.stores.map(r=><Bar key={r.name} label={r.name} value={r.minutes} max={s.total} detail={r.days+" gg"}/>):<p className="muted">Nessuna ora registrata.</p>}</section>
 <section className="card stat-section"><h2>Le 5 giornate più lunghe</h2>{s.top.length?s.top.map((r,i)=><button className="stat-rank" key={r.day.work_date} onClick={()=>onEdit(r.day.work_date)}><span className="rank-number">{i+1}</span><span className="rank-date">{dateLabel(r.day.work_date)}<small>{r.day.store}</small></span><strong>{fmtMinutes(r.minutes)}</strong><ChevronRight size={16}/></button>):<p className="muted">Nessuna giornata con ore chiuse.</p>}</section>
 <section className="card stat-section"><h2>Assenze registrate</h2><div className="stat-absences"><div><strong>{s.vacation}</strong><span>Ferie</span></div><div><strong>{s.sick}</strong><span>Malattia</span></div><div><strong>{s.leave}</strong><span>Permessi</span></div></div></section>
 <p className="small muted stat-footnote">Le statistiche usano le ore chiuse del tuo registro. Riposi e assenze contano solo se registrati. Festività nazionali italiane, escluse le patronali locali; possono coincidere con il fine settimana.</p>
 </div>
}
