export const roles = { admin: 'Admin: Samaksh', officer: 'Officer: Zone-2', citizen: 'Citizen: Demo' } as const
export type Role = keyof typeof roles
export const statuses = ['Open', 'In Progress', 'Resolved'] as const
export type Status = typeof statuses[number]
export const cities = ['Indore', 'Bhopal'] as const
export type City = typeof cities[number]
export type Ward = { id: string; name: string; city: City }
export type Complaint = { id: string; text: string; ward: string; department: string; status: Status; createdAt: string; week: number; cluster?: string; masked: boolean; repeat?: number; repeatWeek?: number; resolvedAt?: string; verified: boolean }
export type Audit = { id: string; at: string; actor: Role; event: string; detail: string }
export type Decision = 'Approved' | 'Dismissed'
export type Pilot = { version: 1; role: Role; wards: Ward[]; departments: string[]; complaints: Complaint[]; audit: Audit[]; decisions: Record<string, Decision>; analyzedAt?: string }
export const weeks = ['W01', 'W02', 'W03', 'W04', 'W05', 'W06', 'W07', 'W08']
export const initialWards: Ward[] = [
  { id:'IN-12', name:'Ward 12', city:'Indore' }, { id:'IN-24', name:'Ward 24', city:'Indore' }, { id:'IN-38', name:'Ward 38', city:'Indore' }, { id:'IN-54', name:'Ward 54', city:'Indore' },
  { id:'BP-05', name:'Ward 05', city:'Bhopal' }, { id:'BP-17', name:'Ward 17', city:'Bhopal' }, { id:'BP-32', name:'Ward 32', city:'Bhopal' }, { id:'BP-48', name:'Ward 48', city:'Bhopal' },
]
export const clusters = [
  {id:'water', label:'Irregular Water Supply', dept:'Water Supply', dependency:'Jal Nigam + PWD', hints:/water|pani|pa[ae]ni|pipe|pressure|tap|पानी|जल|नल|पाइप/giu, variants:[['No water supply since morning', 'सुबह से पानी नहीं आया'],['Low pressure in the main pipeline', 'मुख्य पाइपलाइन में दबाव कम है'],['Water interruptions during supply hours', 'जल आपूर्ति के समय पानी बंद है'],['Leaking valve near the colony entrance', 'कॉलोनी में पानी का वाल्व लीक है']], hypothesis:'Repeated reports in the same ward and supply window are consistent with a shared valve or pressure issue. Verify timings and inspect the distribution line.'},
  {id:'waste', label:'Missed Waste Collection', dept:'Sanitation', dependency:'Sanitation + Ward Office', hints:/waste|garbage|kachra|kachara|sanitation|कचरा|कूड़ा|सफाई/giu, variants:[['Garbage collection vehicle missed the route', 'कचरा गाड़ी नहीं आई'],['Waste accumulating at the market corner', 'बाजार के कोने में कचरा जमा है'],['Bins overflowing near the school', 'स्कूल के पास कूड़ेदान भरे हैं'],['Door-to-door collection delayed again', 'घर से कचरा उठाने में फिर देरी']], hypothesis:'Missed pickups reported around one route suggest a scheduling or vehicle coverage gap. Compare ward logs with the field roster.'},
  {id:'roads', label:'Road Damage & Potholes', dept:'Public Works', dependency:'PWD + Traffic Police', hints:/pothole|road|sadak|gaddha|सड़क|गड्ढ|मार्ग/giu, variants:[['Deep potholes on the main road', 'मुख्य सड़क पर गहरे गड्ढे'],['Road surface damaged after rainfall', 'बारिश के बाद सड़क खराब है'],['Uneven road near the bus stop', 'बस स्टॉप के पास सड़क उबड़-खाबड़ है'],['Patch repair on the service road has failed', 'सर्विस रोड की मरम्मत फिर खराब है']], hypothesis:'Similar road damage reports after rain could reflect a shared drainage or surfacing issue. Confirm conditions with a site inspection.'},
  {id:'lights', label:'Streetlight Outages', dept:'Street Lighting', dependency:'Electrical Wing + Ward Office', hints:/street.?light|light|lamp|batti|बत्ती|लाइट|प्रकाश/giu, variants:[['Streetlights not working near the park', 'पार्क के पास स्ट्रीट लाइट बंद है'],['Multiple lamps out on the same lane', 'गली की कई बत्तियाँ बंद हैं'],['Streetlight flickers at night', 'रात में स्ट्रीट लाइट झपकती है'],['No lighting at the crossing', 'चौराहे पर लाइट नहीं है']], hypothesis:'Adjacent outages reported at similar times could indicate a common feeder fault. Check electricity supply before replacing fixtures.'},
  {id:'drain', label:'Blocked Storm Drains', dept:'Drainage', dependency:'Drainage + Sanitation', hints:/drain|sewer|nali|naali|waterlog|नाली|नाला|जलभराव|सीवर/giu, variants:[['Blocked drain causing waterlogging', 'बंद नाली से जलभराव'],['Storm drain overflow near houses', 'घरों के पास नाला उफन रहा है'],['Sewer smell near the lane junction', 'गली में सीवर की बदबू'],['Drain cover blocked with silt', 'नाली में गाद जमा है']], hypothesis:'Waterlogging and blockage complaints in the same catchment suggest a common obstruction. Confirm upstream and downstream conditions.'},
  {id:'park', label:'Park Maintenance Backlog', dept:'Parks & Gardens', dependency:'Horticulture + Sanitation', hints:/park|garden|bagicha|पार्क|उद्यान|बगीचा/giu, variants:[['Overgrown grass at the public park', 'सार्वजनिक पार्क में घास बढ़ी है'],['Broken bench in the neighborhood garden', 'बगीचे की बेंच टूटी है'],['Park gate is damaged', 'पार्क का गेट खराब है'],['Play area needs maintenance', 'खेल क्षेत्र की मरम्मत जरूरी है']], hypothesis:'Different issues at one public space may share a missed maintenance cycle. Inspect the site and compare recent service records.'},
  {id:'health', label:'Vector Control Requests', dept:'Public Health', dependency:'Health + Drainage', hints:/mosquito|fogging|machhar|मच्छर|फॉगिंग/giu, variants:[['Mosquito breeding near stagnant water', 'रुके पानी के पास मच्छर बढ़े हैं'],['Fogging has not reached the colony', 'कॉलोनी में फॉगिंग नहीं हुई'],['Mosquito complaints near vacant land', 'खाली जमीन के पास मच्छरों की शिकायत'],['Request for vector-control visit', 'मच्छर नियंत्रण दल की जरूरत है']], hypothesis:'Repeated reports may indicate stagnant water in a common area. Ask public-health staff to confirm breeding sites before action.'},
  {id:'traffic', label:'Bus Stop Accessibility', dept:'Transport', dependency:'Transport + Public Works', hints:/transport|bus|shelter|बस|परिवहन/giu, variants:[['Bus stop shelter is damaged', 'बस स्टॉप का शेड खराब है'],['Missing signs at the bus stop', 'बस स्टॉप पर संकेत नहीं हैं'],['Bus boarding area is inaccessible', 'बस चढ़ने की जगह सुगम नहीं है'],['Bus bay obstructed by debris', 'बस बे में मलबा है']], hypothesis:'Repeated access and signage reports may point to a shared stop-design or maintenance issue. Verify the specific locations with transport staff.'},
]
const plan = [
  [5,7,6,8,9,9,13,17], [3,6,5,6,7,7,10,16], [4,5,4,7,5,8,9,14], [4,4,5,4,7,6,7,10],
  [3,4,5,4,7,5,8,12], [3,3,5,4,5,6,7,9], [2,4,3,5,4,5,6,9], [2,3,3,5,5,5,5,7],
]
export function seed(): Pilot {
  const complaints: Complaint[] = []
  for (let week=0;week<8;week++) for(let ward=0;ward<8;ward++) for(let j=0;j<plan[ward][week];j++) {
    const n = complaints.length + 1, slot = (n * 137) % 400
    const cluster = clusters[ward], place = initialWards[ward]
    const [en, hi] = cluster.variants[(j + week) % 4]
    const resolved = slot < 200, repeat = slot >= 85 && slot < 154
    complaints.push({ id: `181-${String(n).padStart(4,'0')}`, text:`${en} · ${hi}`, ward:place.id, department:cluster.dept, status: resolved ? 'Resolved' : slot % 3 === 0 ? 'In Progress' : 'Open', createdAt:new Date(Date.UTC(2025,3,7 + week*7 + j%7)).toISOString(), week, cluster:cluster.id, masked: true, repeat: repeat ? 1 + n % 14 : undefined, verified: slot < 85 })
  }
  // Keep the seed deterministic and the feed representative of both pilot cities.
  return { version:1, role:'admin', wards:initialWards, departments:clusters.map(c=>c.dept), complaints, decisions:{}, audit:[{id:'seed', at:'2025-06-01T10:00:00.000Z', actor:'admin', event:'Demo initialized', detail:'400 synthetic, PII-free complaints loaded.'}] }
}
export function redact(input: string) {
  const types = new Set<string>()
  let text = Array.from(input.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g,'')).map(c => /[०-९]/.test(c) ? String(c.charCodeAt(0)-0x966) : c).join('')
  function mask(regex: RegExp, type: string, token: string) { text = text.replace(regex, () => { types.add(type); return token }) }
  // Mask longer identifiers before phones so Aadhaar is not partially retained.
  mask(/(?<!\d)\d{4}[\s.-]*\d{4}[\s.-]*\d{4}(?!\d)/g, 'Aadhaar', '[AADHAAR REDACTED]')
  mask(/(?<!\d)(?:(?:\+?91|0)[\s().-]*)?\d(?:[\s().-]*\d){9}(?!\d)/g, 'Phone', '[PHONE REDACTED]')
  mask(/[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}/g, 'Email', '[EMAIL REDACTED]')
  const prefix = /(?:\b(?:my\s+name\s+is|i\s+am|i'm|mera\s+naam(?:\s+hai)?|applicant(?:\s+name)?|complainant(?:\s+name)?|customer\s+name|name)\b|मेरा\s+नाम(?:\s+है)?|आवेदक(?:\s+का\s+नाम)?|शिकायतकर्ता(?:\s+का\s+नाम)?|नाम)(?:\s*[:=–-]\s*|\s+)[^\n,;।.!?\[\]]+/giu
  mask(prefix, 'Name', '[NAME REDACTED]')
  mask(/(?:\b(?:mr|mrs|ms|shri|smt)\.?\s+|श्रीमती\s+|श्री\s+)[\p{L}\p{M}'’-]+(?:\s+[\p{L}\p{M}'’-]+){0,2}/giu,'Name','[NAME REDACTED]')
  return {text, types:[...types]}
}
export function matches(input: string, department?: string) {
  return clusters.map(cluster => ({cluster, score:[...input.matchAll(cluster.hints)].length + (department === cluster.dept ? 0.25 : 0)})).filter(m=>m.score >= 1).sort((a,b)=> b.score-a.score)
}
export function metrics(complaints: Complaint[]) {
  const closed = complaints.filter(c=>c.status === 'Resolved')
  const repeats = complaints.filter(isRepeat).length
  const verified = closed.filter(c=> c.verified && !isRepeat(c)).length
  return {total:complaints.length, active:new Set(complaints.map(c=>c.cluster).filter(Boolean)).size, repeats, closed:closed.length, verified, quality:closed.length ? 100*verified/closed.length : 0}
}
export function isRepeat(c: Complaint) { return c.repeat !== undefined && c.repeat < 15 }
export function trend(complaints: Complaint[]) { return weeks.map((_,i)=>complaints.filter(c=>c.week===i).length) }
export function clusterStats(complaints: Complaint[], wards: Ward[]) {
  return wards.flatMap(ward=>clusters.flatMap(cluster=>{
    const rows = complaints.filter(c=>c.cluster===cluster.id && c.ward===ward.id)
    if (!rows.length) return []
    const counts = trend(rows), recent = counts[7], prior = counts[6], surge = prior ? Math.round(100*(recent-prior)/prior) : null
    const m = metrics(rows)
    return [{cluster, ward, id:`${ward.id}-${cluster.id}`, recent, surge, ...m, reopenRate:100*m.repeats/m.total}]
  })).sort((a,b)=> (b.recent+2*b.repeats)-(a.recent+2*a.repeats))
}
export function signals(complaints: Complaint[], wards: Ward[]) {
  const spikes = wards.flatMap(ward=>{
    const rows = complaints.filter(c=>c.ward===ward.id), counts = trend(rows), recent=counts[7], prev=counts[6]
    const surge = prev ? Math.round((recent-prev)/prev*100):null
    if (recent < 5 || (surge !== null && surge < 25)) return []
    return [{ id:`spike-${ward.id}`, ward, severity: recent>=12 && (surge===null || surge>=35) ? 'Critical' : 'Watchlist', title:'Complaint volume spike', fact:`${recent} complaints this week vs. ${prev} last week${surge===null?'':` (+${surge}%)`}.`, advisory:'Ask the ward team to compare new reports against route and service logs, then verify a sample of affected locations before deciding on any response.' }]
  })
  const closures = wards.flatMap(ward=>{
    const rows = complaints.filter(c=>c.ward===ward.id), current=rows.filter(c=>isRepeat(c)&&(c.repeatWeek??c.week)===7).length, prev=rows.filter(c=>isRepeat(c)&&(c.repeatWeek??c.week)===6).length
    if (current < 2 || current <= prev) return []
    return [{id:`closure-${ward.id}`, ward, severity: current>=4?'Critical':'Watchlist', title:'Possible premature closure surge', fact:`${current} repeat-reopen signals this reporting week vs. ${prev} last week. This is not evidence of misconduct.`, advisory:'Review closure evidence and contact a sample of residents through authorized channels to verify whether service was restored. Document findings for human review.'}]
  })
  return [...spikes,...closures].sort((a,b)=>Number(b.severity==='Critical')-Number(a.severity==='Critical'))
}
export function csv(rows: Complaint[], wards: Ward[]) {
  const field = (s: string) => `"${(/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s) ? "'"+s : s).replaceAll('"','""')}"`
  return '\uFEFF' + [['Ticket','City','Ward','Department','Complaint (masked)','Status','Repeat reopen days','Verified non-repeat closure'], ...rows.map(c=>{ const w=wards.find(w=>w.id===c.ward); return [c.id,w?.city??'',w?.name??'',c.department,c.text,c.status,String(c.repeat??''),c.verified&&!isRepeat(c)&&c.status==='Resolved'?'Yes':'No'] })].map(row=>row.map(field).join(',')).join('\r\n')
}
