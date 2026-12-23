import { createElement, useEffect, useId, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Building2, Cpu, GraduationCap, HeartHandshake, Landmark, Plane, Rocket, Shirt, Sparkles, Store, UsersRound, type LucideIcon } from 'lucide-react'
import { audiences, clientLogos, faqs, industries, services } from './data'
import './content.css'

function Arrow() {
  return <span aria-hidden="true">↗</span>
}

const servicePaths = [
  'M3 9v6h4l10 5V4L7 9H3Zm3 6 2 5h3l-2-4m11-6 2-1m-2 4h2',
  'M3 20h18M6 16v-4m5 4V9m5 7v-5M4 8l5-4 4 2 6-4m-4 0h4v4',
  'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1 5 6 6M7 11l2-3 2 2 2-3',
  'M3 5h18v12H9l-5 4v-4H3V5Zm4 5h2m2 0h2m2 0h2',
  'm3 20 4-9 9-8 5 5-9 8-9 4Zm4-9 5 5m2-11 5 5',
  'M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V7Zm12 1v2m0 2v2m0 2v2',
]

export function CapabilityIcon({ index }: { index: number }) {
  return <svg className="lc-icon" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={servicePaths[index % servicePaths.length]} /></svg>
}

function ContactLink({ to = '/contact', children = 'Discuss your project' }) {
  return <Link className="lc-action" to={to}>{children} <Arrow /></Link>
}

export function Services() {
  return <div className="lc-content lc-shell lc-services-page">
    <header className="lc-services-intro">
      <div className="lc-services-intro-copy">
        <p className="lc-kicker">Our services</p>
        <h1>Ideas with purpose.<br /><em>Impact that lasts.</em></h1>
        <p>From the first business question to the final creative execution, choose the expertise your project needs.</p>
        <a className="lc-services-discover" href="#capabilities">Discover our capabilities <span aria-hidden="true">↓</span></a>
      </div>
      <div className="lc-services-art" aria-hidden="true"><span /><span /><span /></div>
    </header>
    <section className="lc-capabilities" id="capabilities" aria-labelledby="capabilities-heading">
      <div className="lc-capabilities-heading"><div><p className="lc-kicker">The collective advantage</p><h2 id="capabilities-heading">Six ways to move forward.</h2></div><p>Distinct disciplines. One shared ambition: making meaningful things happen.</p></div>
      <div className="row g-4 lc-service-grid">{services.map((s, i) => <div className="col-12 col-md-6 col-xl-4" key={s.slug}><Link to={'/services/' + s.slug} className="lc-service">
        <div className="lc-service-top"><span className="lc-service-number">{String(i + 1).padStart(2, '0')} / 06</span><span className="lc-service-icon"><CapabilityIcon index={i} /></span></div>
        <div><h3>{s.title}</h3><p>{s.summary}</p></div>
        <span className="lc-service-link">Explore service <span className="lc-service-arrow"><Arrow /></span></span>
      </Link></div>)}</div>
    </section>
    <FAQ />
    <section className="lc-panel"><h2>Have a brief in mind?</h2><p>Tell us about your organisation and the change you want to make.</p><ContactLink /></section>
  </div>
}

export function Service() {
  const { slug } = useParams()
  const s = services.find(item => item.slug === slug)
  if (!s) return <div className="lc-content lc-shell lc-intro"><h1>Service not found</h1><Link className="lc-link" to="/services">Explore all services <Arrow /></Link></div>
  return <article className="lc-content lc-shell">
    <nav aria-label="Breadcrumb" className="lc-breadcrumb"><Link to="/services">Services</Link> <span aria-hidden="true">/</span> <span>{s.title}</span></nav>
    <header className="lc-intro"><h1>{s.title}</h1><p>{s.summary}</p><ContactLink to={'/contact?service=' + s.slug}>Start a project</ContactLink></header>
    <section className="lc-split"><h2>{s.question}</h2><p>{s.description}</p></section>
    <section className="lc-split"><h2>What we can deliver</h2><ul>{s.outcomes.map(o => <li key={o}>{o}</li>)}</ul></section>
    <section className="lc-panel"><h2>Brief the collective.</h2><p>{s.brief}</p><ContactLink to={'/contact?service=' + s.slug}>Discuss this service</ContactLink></section>
  </article>
}

export function Statistics({ items }: { items: ReadonlyArray<{ value: string; label: string }> }) {
  return <dl className="lc-stats">{items.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
}

export function Testimonials({ entries }: { entries: ReadonlyArray<{ quote: string; attribution: string }> }) {
  if (entries.length === 0) return null
  return <section className="lc-quotes"><h2>Client perspectives</h2>{entries.map(e => <figure key={e.attribution}><blockquote>{e.quote}</blockquote><figcaption>{e.attribution}</figcaption></figure>)}</section>
}

export function Audiences() {
  const icons = [Rocket, Store, Building2, Landmark, UsersRound]
  return <section className="lc-content lc-audiences" id="organisations">
    <div className="lc-audience-heading"><p className="lc-kicker">Who we work with</p><h2>Different organisations.<br /><em>Shared ambition.</em></h2><p className="lc-audience-intro">Our multidisciplinary approach allows us to engage with a diverse range of organisations and stakeholders, including:</p></div>
    <ul className="row g-3 lc-audience-grid">
      {audiences.map((a, i) => {
        const Icon = icons[i]
        return <li className={'col-12 col-sm-6 ' + (i > 2 ? 'col-lg-6' : 'col-lg-4')} key={a.name}><div className="lc-audience-card">
          <div className="lc-audience-card-top"><span className="lc-audience-icon"><Icon size={25} strokeWidth={1.5} aria-hidden="true" /></span><span className="lc-audience-number" aria-hidden="true">{String(i + 1).padStart(2, '0')} / 05</span></div>
          <h3>{a.name}</h3>
        </div></li>
      })}
    </ul>
  </section>
}

export function ClientLogos() {
  const marquee = useRef<HTMLMarqueeElement>(null)
  const [paused, setPaused] = useState(false)
  const id = useId()
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const respectPreference = () => { if (preference.matches) setPaused(true) }
    respectPreference()
    preference.addEventListener('change', respectPreference)
    return () => preference.removeEventListener('change', respectPreference)
  }, [])
  const logos = <ul className="lc-client-track" aria-label="Client logos">
    {clientLogos.map(logo => <li key={logo.image}><img src={'/brand/clients/' + logo.image + '.webp'} alt={logo.name} width="240" height="130" loading="lazy" /></li>)}
  </ul>
  return <section className="lc-content lc-clients" aria-labelledby={id + '-heading'}>
    <div className="lc-clients-heading"><div><p className="lc-kicker">Our experience</p><h2 id={id + '-heading'}>Working together, creating impact.</h2></div>
      <button className="lc-marquee-toggle" type="button" aria-controls={id} onClick={() => setPaused(!paused)}>{paused ? 'Play' : 'Pause'} client logos</button>
    </div>
    {paused
      ? <div className="lc-client-static" id={id} tabIndex={0} role="region" aria-label="Client logos">{logos}</div>
      : createElement('marquee', {
        className: 'lc-client-marquee',
        id,
        ref: marquee,
        behavior: 'alternate',
        scrollamount: 4,
        onMouseEnter: () => marquee.current?.stop(),
        onMouseLeave: () => marquee.current?.start(),
      }, logos)}
  </section>
}

export function Experience() {
  const industryIcons: Record<(typeof industries)[number], LucideIcon> = {
    'Beauty & Personal Care': Sparkles,
    'Education & Training': GraduationCap,
    Fashion: Shirt,
    'Financial Services': Landmark,
    'Social Impact & Development': HeartHandshake,
    Technology: Cpu,
    'Tourism & Hospitality': Plane,
  }
  return <div className="lc-content lc-shell">
    <header className="lc-intro"><p className="lc-kicker">Our experience</p><h1>Experience that creates impact.</h1><p>Our experience reflects a commitment to understanding each organisation’s ambitions, identifying opportunities and translating ideas into purposeful action.</p></header>
    <ClientLogos />
    <Audiences />
    <section className="lc-industries" aria-labelledby="industries-heading">
      <div className="lc-industries-intro"><div><p className="lc-kicker">Across industries</p><h2 id="industries-heading">Our industry experience</h2></div><p>At Luminari Collective, we believe meaningful growth begins with clarity and is strengthened through collaboration. Through every partnership, we strive to strengthen brands, unlock potential and create lasting value.</p></div>
      <ul className="row g-3 lc-industry-grid">
        {industries.map((industry, i) => {
          const Icon = industryIcons[industry]
          return <li className={'col-12 col-sm-6 ' + (i > 3 ? 'col-lg-4' : 'col-lg-3')} key={industry}><div className="lc-industry-card">
            <span className="lc-industry-icon"><Icon size={28} strokeWidth={1.5} aria-hidden="true" /></span><h3>{industry}</h3>
          </div></li>
        })}
      </ul>
      <div className="lc-industry-clients"><h3>Organisations we’ve worked with</h3><ul className="lc-industry-logos" aria-label="Organisations we’ve worked with">
        {clientLogos.map(logo => <li key={logo.image}><img src={'/brand/clients/' + logo.image + '.webp'} alt={logo.name} width="240" height="130" loading="lazy" /></li>)}
      </ul></div>
    </section>
    <section className="lc-panel"><h2>Let’s create something meaningful.</h2><ContactLink /></section>
  </div>
}

export function FAQ() {
  return <section className="lc-content lc-faq"><div><p className="lc-kicker">Working together</p><h2>Common questions</h2></div><div>{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
}

export function About() {
  return <div className="lc-content lc-shell">
    <header className="lc-intro"><p className="lc-kicker">The collective</p><h1>The home of inspired thinking.</h1><p>Luminari Collective is a South African creative and business solutions hub. We bring strategy, creative intelligence and commercial insight together to help brands grow.</p></header>
    {/* <Statistics items={[{value:'6',label:'Core capabilities'},{value:'2',label:'City bases'},{value:'2',label:'Practice leads'}]} /> */}
    <section className="row g-4 lc-split lc-vision"><div className="col-12 col-md-5"><img src="/brand/vision-room.webp" width="1080" height="1350" loading="lazy" alt="A bright meeting room." /></div><div className="col-12 col-md-7 lc-vision-copy"><h2>Our vision</h2><p>To become a trusted force in shaping brands, advancing businesses and illuminating possibilities through strategic thinking, creative intelligence and meaningful impact.</p><h2>Our mission</h2><p>We start with our clients’ ambitions, challenges and opportunities. We combine strategic thinking and commercial insight to develop integrated solutions that strengthen brands and support growth.</p></div></section>
    <section className="lc-team"><div className="row g-4 g-lg-5"><div className="col-12 col-lg-4"><img className="lc-team-photo" src="/brand/collective-portrait.webp" width="950" height="1400" loading="lazy" alt="The two Luminari Collective team members together." /></div><div className="col-12 col-lg-8 lc-team-copy"><p className="lc-kicker">Our people</p><h2>The architects behind the collective</h2><div className="lc-team-grid">
      <article><h3>Sibahle Dlamini</h3><strong>Commercial &amp; Client Relations Executive</strong><p>Sibahle brings over a decade of banking and financial services experience to business development, client relations and strategic partnerships. She helps clients identify opportunities and shape purposeful commercial relationships.</p><a className="lc-link" href="mailto:dlamini.sibahle@luminaricollective.com">Email Sibahle <Arrow /></a></article>
      <article><h3>Nondumiso Mndebele</h3><strong>Brand &amp; Creative Strategist</strong><p>With ten years of experience across marketing and communications, Nondumiso leads creative strategy, brand development and communications. She translates a brand’s ambitions into a story its audience can recognise.</p><a className="lc-link" href="mailto:mndebele.nondumiso@luminaricollective.com">Email Nondumiso <Arrow /></a></article>
    </div></div></div></section><Audiences /><section className="lc-panel"><h2>Let’s talk about your next move.</h2><ContactLink /></section>
  </div>
}

export function Privacy() {
  return <article className="lc-content lc-shell lc-privacy"><header className="lc-intro"><p className="lc-kicker">Website information</p><h1>Enquiry privacy notice</h1></header>
    <h2>When you contact us</h2><p>Luminari Collective uses the contact details and project information you share to respond, discuss the scope of work and prepare a proposal when requested. Please leave confidential client records, identity numbers and payment details out of your brief.</p>
    <h2>How your message reaches us</h2><p>When you email us, your message reaches our team through our email provider. We use technical delivery information to diagnose problems and limit abuse. Our commercial and creative leads may work together on your request.</p>
    <h2>Questions about your information</h2><p>For questions about storage, or to request access, correction or deletion of your enquiry information, contact Sibahle at <a href="mailto:dlamini.sibahle@luminaricollective.com">dlamini.sibahle@luminaricollective.com</a> or call <a href="tel:+27716398188">071 639 8188</a>. Include the email address you originally used so the team can locate your enquiry.</p>
  </article>
}
