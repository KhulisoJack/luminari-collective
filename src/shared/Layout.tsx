import { useState,useEffect,useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { animate } from 'framer-motion/dom/mini'
export function Header(){
 const [open,setOpen]=useState(false)
 const button=useRef<HTMLButtonElement>(null)
 const {pathname}=useLocation()
 useEffect(()=>{const nav=document.getElementById('main-nav');if(open && nav && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){const animation=animate(nav,{opacity:[0.4,1]},{duration:.14});return ()=>animation.stop()}},[open])
 useEffect(()=>setOpen(false),[pathname])
 useEffect(()=>{function escape(e:KeyboardEvent){if(e.key==='Escape' && open){setOpen(false);button.current?.focus()}} document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape)},[open])
 return <header className="mast"><div className="wrap mast-inner"><Link to="/" aria-label="Luminari Collective home"><img src="/brand/luminari-supplied.webp" width="1000" height="873" alt="Luminari Collective"/></Link>
 <button ref={button} className="toggle" onClick={()=>setOpen(!open)} aria-controls="main-nav" aria-expanded={open} aria-label={open?'Close menu':'Open menu'}>{open?<X/>:<Menu/>}</button>
 <nav aria-label="Main" id="main-nav" className={open?'opened':''}>{[['/','Home'],['/about','About us'],['/services','Services'],['/experience','Experience'],['/contact','Contact us']].map(([to,label])=><NavLink end={to==='/'} key={to} to={to}>{label}</NavLink>)}<Link to="/contact" className="nav-cta">Let’s talk <ArrowUpRight size={16}/></Link></nav></div></header>
}
export function Footer(){return <footer><div className="wrap footer-inner"><Link to="/"><img src="/brand/luminari-supplied.webp" width="100" height="87" alt="Luminari Collective home"/></Link><p>Home of Illuminating Possibilities</p><Link to="/privacy">Privacy</Link><Link to="/contact">Contact</Link></div></footer>}
export function ContactIntro(){return <div className="contact-copy"><p className="eyebrow"><i/>Get in touch</p><h1>Start a<br/><em>conversation.</em></h1><p>Tell us what you’re working on and where you’d like to go. Sibahle leads new project enquiries.</p><h2>Talk to Sibahle</h2><a href="mailto:dlamini.sibahle@luminaricollective.com">dlamini.sibahle@luminaricollective.com</a><a href="tel:+27716398188">071 639 8188</a><h2>Brand and creative strategy</h2><a href="mailto:mndebele.nondumiso@luminaricollective.com">mndebele.nondumiso@luminaricollective.com</a><a href="tel:+27813804510">081 380 4510</a><p>Johannesburg / Durban</p></div>}
export function NotFound(){return <section className="wrap missing"><p className="eyebrow">404</p><h1>Page not found.</h1><p>Find a service or get in touch with the collective.</p><Link className="button" to="/">Return home <ArrowUpRight size={17}/></Link></section>}
export function Skip(){return <a href="#main" className="skip">Skip to content</a>}
