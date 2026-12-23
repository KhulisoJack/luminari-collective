import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ArrowDownRight, MapPin, Sparkle } from 'lucide-react'
import { Audiences, ClientLogos } from '../content/Content'
import { services } from '../content/data'

const slides = [
  { src: '/brand/hero.webp', alt: 'An olive ribbon sculpture curves through a sunlit architectural space.', caption: 'The Luminari form' },
  { src: '/brand/collective-team.webp', alt: 'Two members of the Luminari Collective team together.', caption: 'The collective' },
  { src: '/brand/vision-room.webp', alt: 'A bright meeting room.', caption: 'A space for ideas' },
] as const

export default function Home() {
  const [slide, setSlide] = useState(0)
  return <>
    <section className="hero wrap">
      <div className="hero-copy">
        <h1>Beyond ideas.<br/><em>Into impact.</em></h1>
        <p className="lead">We bring strategy, creativity and commercial insight together to help brands find clarity and businesses grow.</p>
        <div className="button-row"><Link className="button" to="/contact">Start a project <ArrowUpRight size={17}/></Link><Link className="textlink" to="/services">Explore services <ArrowDownRight size={16}/></Link></div>
        <div className="location"><MapPin size={15}/> Johannesburg <span>/</span> Durban</div>
      </div>
      <figure className="hero-art"><img width="1050" height="1000" fetchPriority="high" src={slides[slide].src} alt={slides[slide].alt}/><figcaption><Sparkle size={16}/> {slides[slide].caption} <span aria-live="polite">{slide + 1} / {slides.length}</span></figcaption><div className="hero-controls"><button type="button" aria-label="Previous banner image" onClick={()=>setSlide((slide + slides.length - 1) % slides.length)}>←</button><button type="button" aria-label="Next banner image" onClick={()=>setSlide((slide + 1) % slides.length)}>→</button></div></figure>
    </section>
    <section className="caps"><div className="wrap"><div className="section-heading"><div><h2>How we create <em>impact.</em></h2></div><Link className="textlink" to="/services">View all services <ArrowUpRight size={17}/></Link></div>
    <div className="row g-3 caps-grid">{services.map(s=><div className="col-12 col-md-6 col-lg-4" key={s.slug}><Link className="cap" to={'/services/'+s.slug}><div className="cap-content"><h3>{s.title}</h3><div className="cap-details"><p>{s.summary}</p><span>Explore service <ArrowUpRight size={17}/></span></div></div></Link></div>)}</div></div></section>
    <div className="wrap"><ClientLogos /><Link className="textlink" to="/experience">Explore our experience <ArrowUpRight size={17}/></Link></div>
    <div className="wrap"><Audiences/></div>
    <section className="collective"><div className="wrap"><p className="eyebrow"><i/> The collective</p><h2>The home of<br/><em>inspired thinking.</em></h2><p>Meet the team behind Luminari Collective.</p><Link className="button pale" to="/about">Meet the collective <ArrowUpRight size={17}/></Link></div></section>
  </>
}
