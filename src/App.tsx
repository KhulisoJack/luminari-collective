import { Component,lazy,Suspense,useEffect,useRef, type ReactNode } from 'react'
import { Routes,Route, useLocation } from 'react-router-dom'
import { QueryClient,QueryClientProvider } from '@tanstack/react-query'
import { Header,Footer,ContactIntro,NotFound,Skip } from './shared/Layout'
import Home from './features/home/Home'
import { About,Experience,Services,Service,Privacy } from './features/content/Content'
const Enquiry = import.meta.env.SSR ? (await import('./features/enquiry/Enquiry')).default : lazy(()=>import('./features/enquiry/Enquiry'))
import { meta } from './shared/metadata'
const client=new QueryClient({defaultOptions:{mutations:{retry:false}}})
class Boundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){console.error('Luminari page rendering failed');window.dispatchEvent(new Event('luminari:render-error'))}
 render(){return this.state.failed?<section className="wrap missing"><h1>Something went wrong.</h1><p>The page may have been updated. Reload to try again, or <a href="mailto:dlamini.sibahle@luminaricollective.com">email Sibahle</a>.</p><button className="button" type="button" onClick={()=>window.location.reload()}>Reload page</button></section>:this.props.children}
}
export function App(){
 const {pathname}=useLocation(); const previous=useRef(pathname)
 useEffect(()=>{const m=meta(pathname); document.title=m.title
 for(const [selector,value] of [['meta[name="description"]',m.description],['meta[property="og:title"]',m.title],['meta[property="og:description"]',m.description],['meta[property="og:url"]',m.url],['meta[name="robots"]',m.valid?'index,follow':'noindex,follow']])document.querySelector(selector)?.setAttribute('content',value)
 document.querySelector('link[rel="canonical"]')?.setAttribute('href',m.url)
 if(previous.current!==pathname){previous.current=pathname;window.scrollTo(0,0);document.querySelector<HTMLElement>('main')?.focus({preventScroll:true})}
 },[pathname])
 return <QueryClientProvider client={client}><Skip/><Header/><main id="main" tabIndex={-1}><Boundary key={pathname}><Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/><Route path="/services" element={<Services/>}/><Route path="/services/:slug" element={<Service/>}/><Route path="/experience" element={<Experience/>}/><Route path="/contact" element={<div className="wrap contact-layout"><div className="row g-4 g-xl-5"><div className="col-12 col-lg-4"><img className="contact-photo" src="/brand/collective-team.webp" width="1200" height="1258" alt="Two members of the Luminari Collective team working together."/></div><div className="col-12 col-lg-8"><div className="row g-4"><div className="col-12 col-lg-5"><ContactIntro/></div><div className="col-12 col-lg-7"><Suspense fallback={<p role="status">Loading enquiry form…</p>}><Enquiry/></Suspense></div></div></div></div></div>}/><Route path="/privacy" element={<Privacy/>}/><Route path="*" element={<NotFound/>}/></Routes></Boundary></main><Footer/></QueryClientProvider>
}
