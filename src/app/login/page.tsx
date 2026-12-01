'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Landmark, ShieldCheck, UserRound } from 'lucide-react'
import { roles, type Role } from '../../pilot'
import { usePilot } from '../../store'

export default function Login(){
  const {state,role,storageError}=usePilot(), router=useRouter()
  return <main className="login-page"><section className="panel login-card"><Link href="/" className="brand"><span className="brand-icon"><Landmark size={23}/></span><span><strong>Nivaran<span>-360</span></strong><small>CM HELPLINE 181</small></span></Link><h1>Demo sign in</h1><p>Choose a pilot role. No credentials are collected, and this does not authenticate an identity.</p>{storageError&&<p className="warning" role="alert">{storageError}</p>}<div className="login-roles">{(Object.keys(roles) as Role[]).map(r=><button className="button secondary" disabled={!state} key={r} onClick={()=>{if(role(r,true))router.push('/')}}><UserRound size={17}/>{roles[r]}<ArrowRight size={16}/></button>)}</div><p className="login-notice"><ShieldCheck size={16}/> Synthetic pilot · Zero automated punitive actions.</p><Link className="back" href="/"><ArrowLeft size={16}/> Back to dashboard</Link></section></main>
}
