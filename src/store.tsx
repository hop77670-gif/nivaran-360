'use client'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { cities, matches, redact, roles, seed, signals, statuses, type City, type Decision, type Pilot, type Role, type Status } from './pilot'

const key = 'nivaran360-pilot-v1'
function append(state:Pilot, event:string, detail:string):Pilot {
  return {...state, audit:[...state.audit,{ id:crypto.randomUUID(), at:new Date().toISOString(), actor:state.role, event, detail }]}
}
function useStore() {
  const [state,setState]=useState<Pilot|null>(null)
  const [storageError,setStorageError]=useState('')
  const current=useRef<Pilot|null>(null)
  useEffect(()=>{
    function load() {
      try {
        const saved=localStorage.getItem(key)
        const restored = saved ? JSON.parse(saved) as Pilot : seed()
        if (restored.version!==1 || !Array.isArray(restored.complaints) || !Array.isArray(restored.audit) || !Array.isArray(restored.wards) || !Array.isArray(restored.departments) || !(restored.role in roles) || !restored.decisions) throw Error('Invalid stored data')
        if (!saved) localStorage.setItem(key, JSON.stringify(restored))
        current.current=restored; setState(restored); setStorageError('')
      } catch { setStorageError('Browser storage is unavailable or contains invalid data. No changes will be saved.'); if(!current.current) setState(seed()) }
    }
    function sync(event:StorageEvent) { if(event.key===key || event.key===null) load() }
    load(); window.addEventListener('storage', sync)
    return ()=>window.removeEventListener('storage', sync)
  },[])
  function update(fn:(s:Pilot)=>Pilot|null):boolean {
    if(!current.current) return false
    const next=fn(current.current)
    if(!next) return false
    try { localStorage.setItem(key,JSON.stringify(next)); current.current=next; setState(next); setStorageError(''); return true }
    catch { setStorageError('Could not save to browser storage. Your change was not applied.'); return false }
  }
  return {state, storageError,
    role(role:Role, login=false) { return update(s=> {
      const next = s.role===role ? s : append({...s,role},'Role switched',`${roles[s.role]} → ${roles[role]}`)
      return login ? append(next,'Demo sign-in',`Signed in as ${roles[role]}. No credentials collected.`) : next
    }) },
    create(input:string, ward:string, department:string) { return update(s=> {
      if(!input.trim() || input.length>1200 || !s.wards.some(w=>w.id===ward) || !s.departments.includes(department)) return null
      const redacted=redact(input.trim()), match=matches(redacted.text, department)[0], nextId=1+Math.max(0,...s.complaints.map(c=>Number(c.id.replace('181-',''))||0))
      const id=`181-${String(nextId).padStart(4,'0')}`
      const next={...s, complaints:[{id,text:redacted.text,ward,department,status:'Open' as const,createdAt:new Date().toISOString(),week:7,cluster:match?.cluster.id,masked:redacted.types.length>0,verified:false},...s.complaints]}
      return append(redacted.types.length ? append(next,'PII redacted',`${id}: ${redacted.types.join(', ')} masked before save.`) : next,'Complaint registered',id)
    }) },
    status(id:string,status:Status) { return update(s=>{
      const c=s.complaints.find(c=>c.id===id)
      if(s.role==='citizen'||!c||c.status===status||!statuses.includes(status)) return null
      const now=new Date(), elapsed=c.resolvedAt ? now.getTime()-Date.parse(c.resolvedAt) : Infinity
      const reopened=c.status==='Resolved' && elapsed>=0 && elapsed<15*86400000
      const changed={...c,status,verified:false,resolvedAt:status==='Resolved'?now.toISOString():undefined,repeat:reopened?Math.max(1,Math.floor(elapsed/86400000)):c.repeat,repeatWeek:reopened?7:c.repeatWeek}
      return append({...s,complaints:s.complaints.map(row=>row.id!==id?row:changed)},'Complaint status changed',`${id}: ${c.status} → ${status}${reopened?' · repeat reopen detected':''}`)
    }) },
    decide(id:string, decision:Decision, confirmed:boolean) { return update(s=>{
      if(!confirmed||s.role!=='officer'||s.decisions[id]||!signals(s.complaints,s.wards).some(a=>a.id===id)) return null
      return append({...s,decisions:{...s.decisions,[id]:decision}},`Advisory ${decision.toLowerCase()}`,`${id}: human decision recorded; no field dispatch or punitive action.`)
    }) },
    analyze() { return update(s=>{
      if(s.role!=='admin') return null
      const complaints=s.complaints.map(c=>({...c,cluster:matches(c.text,c.department)[0]?.cluster.id??c.cluster}))
      return append({...s,complaints,analyzedAt:new Date().toISOString()},'Root-cause analysis run',`${complaints.length} masked records evaluated locally.`)
    }) },
    addMaster(kind:'ward'|'department', input:string, city:City) { return update(s=>{
      const name=input.trim()
      if(s.role!=='admin'||!/^[\p{L}\p{M}\p{N} &()/-]{2,45}$/u.test(name)||redact(name).types.length||!cities.includes(city)) return null
      if(kind==='ward') {
        if(s.wards.some(w=>w.city===city&&w.name.toLowerCase()===name.toLowerCase())) return null
        return append({...s, wards:[...s.wards,{name,city,id:`${city.slice(0,2).toUpperCase()}-${crypto.randomUUID().slice(0,8)}`}]},'Ward added',`${city} · ${name}`)
      }
      if(s.departments.some(d=>d.toLowerCase()===name.toLowerCase())) return null
      return append({...s,departments:[...s.departments,name]},'Department added',name)
    }) },
    reset(confirmed:boolean) { return update(s=>s.role==='admin'&&confirmed ? append({...seed(),audit:s.audit},'Demo database reset','Synthetic data restored; audit history retained.') : null) }
  }
}
const Context=createContext<ReturnType<typeof useStore>|null>(null)
export function PilotProvider({children}:{children:ReactNode}) { return <Context.Provider value={useStore()}>{children}</Context.Provider> }
export function usePilot() { const context=useContext(Context); if(!context) throw Error('Pilot provider missing'); return context }
