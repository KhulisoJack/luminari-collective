import { Link, useParams } from 'react-router-dom'
import { audiences, faqs, services } from './data'
import './content.css'

function Arrow() {
  return <span aria-hidden="true">↗</span>
}

const audiencePaths = [
  'M3 17V9l6-4v12m1-6 5-3v9m1-4 5-3v7M2 20h20',
  'M3 20V8l6-4 6 4v12m-9-8h2m3 0h2m2-1 6-2v11M2 20h20',
  'm2 9 10-6 10 6H2Zm2 11h16M6 11v6m4-6v6m4-6v6m4-6v6',
  'M3 19h18M4 16V9l8-4 8 4v7m-13-4 5-3 5 3m-9 4 4-2 4 2',
  'M4 20c0-4 3-6 8-6s8 2 8 6M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  'M12 3v18M3 12h18m-3-6L6 18m0-12 12 12',
]
const servicePaths = [
  'M3 9v6h4l10 5V4L7 9H3Zm3 6 2 5h3l-2-4m11-6 2-1m-2 4h2',
  'M3 20h18M6 16v-4m5 4V9m5 7v-5M4 8l5-4 4 2 6-4m-4 0h4v4',
  'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1 5 6 6M7 11l2-3 2 2 2-3',
  'M3 5h18v12H9l-5 4v-4H3V5Zm4 5h2m2 0h2m2 0h2',
  'm3 20 4-9 9-8 5 5-9 8-9 4Zm4-9 5 5m2-11 5 5',
  'M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V7Zm12 1v2m0 2v2m0 2v2',
]

export function CapabilityIcon({ index, audience = false }: { index: number; audience?: boolean }) {
  const paths = audience ? audiencePaths : servicePaths
  return <svg className="lc-icon" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[index % paths.length]} /></svg>
}

function ContactLink({ to = '/contact', children = 'Discuss your project' }) {
  return <Link className="lc-action" to={to}>{children} <Arrow /></Link>
}

export function Services() {
  return <div className="lc-content lc-shell">
    <header className="lc-intro"><p className="lc-kicker">Our services</p><h1>How we create impact.</h1><p>From the first business question to the final creative execution, choose the expertise your project needs.</p></header>
    <div className="lc-service-grid">{services.map((s, i) => <Link to={'/services/' + s.slug} className="lc-service" key={s.slug}>
      <CapabilityIcon index={i} /><h2>{s.title}</h2><p>{s.summary}</p><span className="lc-link">Explore service <Arrow /></span>
    </Link>)}</div>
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
  return <section className="lc-content lc-audiences"><p className="lc-kicker">Who we work with</p><h2>Different organisations. Shared ambition.</h2><div className="lc-audience-grid">
    {audiences.map((a, i) => <div key={a.name}><CapabilityIcon index={i} audience /><h3>{a.name}</h3><p>{a.need}</p></div>)}
  </div></section>
}

export function FAQ() {
  return <section className="lc-content lc-faq"><div><p className="lc-kicker">Working together</p><h2>Common questions</h2></div><div>{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
}

export function About() {
  return <div className="lc-content lc-shell">
    <header className="lc-intro"><p className="lc-kicker">The collective</p><h1>The home of inspired thinking.</h1><p>Luminari Collective is a South African creative and business solutions hub. We bring strategy, creative intelligence and commercial insight together to help brands grow.</p></header>
    <Statistics items={[{value:'6',label:'Core capabilities'},{value:'2',label:'City bases'},{value:'2',label:'Practice leads'}]} />
    <section className="lc-split"><h2>Beyond ideas.<br />Into impact.</h2><div><h3>Our vision</h3><p>To become a trusted force in shaping brands, advancing businesses and illuminating possibilities through strategic thinking, creative intelligence and meaningful impact.</p><h3>Our mission</h3><p>We start with our clients’ ambitions, challenges and opportunities. We combine strategic thinking and commercial insight to develop integrated solutions that strengthen brands and support growth.</p></div></section>
    <section className="lc-team"><p className="lc-kicker">Our people</p><h2>The architects behind the collective</h2><div className="lc-team-grid">
      <article><h3>Sibahle Dlamini</h3><strong>Commercial &amp; Client Relations Executive</strong><p>Sibahle brings over a decade of banking and financial services experience to business development, client relations and strategic partnerships. She helps clients identify opportunities and shape purposeful commercial relationships.</p><a className="lc-link" href="mailto:dlamini.sibahle@luminaricollective.com">Email Sibahle <Arrow /></a></article>
      <article><h3>Nondumiso Mndebele</h3><strong>Brand &amp; Creative Strategist</strong><p>With ten years of experience across marketing and communications, Nondumiso leads creative strategy, brand development and communications. She translates a brand’s ambitions into a story its audience can recognise.</p><a className="lc-link" href="mailto:mndebele.nondumiso@luminaricollective.com">Email Nondumiso <Arrow /></a></article>
    </div></section><Audiences /><section className="lc-panel"><h2>Let’s talk about your next move.</h2><ContactLink /></section>
  </div>
}

export function Privacy() {
  return <article className="lc-content lc-shell lc-privacy"><header className="lc-intro"><p className="lc-kicker">Website information</p><h1>Enquiry privacy notice</h1></header>
    <h2>When you contact us</h2><p>Luminari Collective uses the contact details and project information you share to respond, discuss the scope of work and prepare a proposal when requested. Please leave confidential client records, identity numbers and payment details out of your brief.</p>
    <h2>How your message reaches us</h2><p>When you email us, your message reaches our team through our email provider. We use technical delivery information to diagnose problems and limit abuse. Our commercial and creative leads may work together on your request.</p>
    <h2>Questions about your information</h2><p>For questions about storage, or to request access, correction or deletion of your enquiry information, contact Sibahle at <a href="mailto:dlamini.sibahle@luminaricollective.com">dlamini.sibahle@luminaricollective.com</a> or call <a href="tel:+27716398188">071 639 8188</a>. Include the email address you originally used so the team can locate your enquiry.</p>
  </article>
}
