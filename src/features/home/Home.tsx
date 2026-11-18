import { Link } from 'react-router-dom'
import { ArrowUpRight, ArrowDownRight, MapPin, Sparkle } from 'lucide-react'
import { Audiences, CapabilityIcon } from '../content/Content'
import { services } from '../content/data'
export default function Home() {
  return <>
    <section className="hero wrap">
      <div className="hero-copy">
        <p className="eyebrow"><i/> Independent strategy & creative collective</p>
        <h1>Beyond ideas.<br/><em>Into impact.</em></h1>
        <p className="lead">We bring strategy, creativity and commercial insight together to help brands find clarity and businesses grow.</p>
        <div className="button-row"><Link className="button" to="/contact">Start a project <ArrowUpRight size={17}/></Link><Link className="textlink" to="/services">Explore services <ArrowDownRight size={16}/></Link></div>
        <div className="location"><MapPin size={15}/> Johannesburg <span>/</span> Durban</div>
      </div>
      <figure className="hero-art"><img width="1050" height="1000" fetchPriority="high" src="/brand/hero.webp" alt="An olive ribbon sculpture curves through a sunlit architectural space."/><figcaption><Sparkle size={16}/> The Luminari form</figcaption></figure>
    </section>
    <section className="caps"><div className="wrap"><div className="section-heading"><div><p className="eyebrow"><i/>Our expertise</p><h2>How we create <em>impact.</em></h2></div><Link className="textlink" to="/services">View all services <ArrowUpRight size={17}/></Link></div>
    <div className="caps-grid">{services.map((s,i)=><Link className="cap" key={s.slug} to={'/services/'+s.slug}><div className="cap-symbol"><CapabilityIcon index={i}/><ArrowUpRight size={18}/></div><h3>{s.title}</h3><p>{s.summary}</p></Link>)}</div></div></section>
    <div className="wrap"><Audiences/></div>
    <section className="collective"><div className="wrap"><p className="eyebrow"><i/> The collective</p><h2>The home of<br/><em>inspired thinking.</em></h2><p>Meet Sibahle and Nondumiso, the commercial and creative leads behind Luminari Collective.</p><Link className="button pale" to="/about">Meet the collective <ArrowUpRight size={17}/></Link></div></section>
  </>
}
