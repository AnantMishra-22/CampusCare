import { useState } from 'react'
import { ArrowDown, ArrowRight, Check, ChevronRight, ClipboardList, Compass, FlaskConical, HeartHandshake, LockKeyhole, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDemo } from '../../app/demo'
import { useAccount } from '../../app/accounts'
import { EmptyState, prettyDate, StatusBadge } from '../../components/ui'
import { studentCases } from '../../domain/cases.js'
import { concerns, departments } from '../../domain/types.js'
import type { Concern, DepartmentId } from '../../domain/types.js'
import { concernDetails, departmentConcerns } from './content'

function HeroArt() {
  return <div className="hero-art" aria-hidden="true">
    <svg viewBox="0 0 490 370" fill="none" className="hero-drawing">
      <path d="M29 300C104 341 384 346 439 260C486 186 390 88 287 50C218 24 158 38 118 77C46 148 157 252 233 269C302 284 368 242 353 174C339 114 265 104 216 119C120 149 104 307 189 360" stroke="#A1D7BA" strokeOpacity=".46" strokeWidth="1.6" strokeDasharray="5 8" />
      <path d="M399 328C347 301 329 261 318 232" stroke="#80C4A4" strokeWidth="1.4" />
      <path d="M387 320C356 315 348 299 349 282C369 286 383 300 387 320ZM369 293C383 275 385 257 376 239C362 256 361 271 369 293ZM342 270C322 272 304 262 299 245C318 243 335 254 342 270ZM399 328C422 323 436 310 440 294C420 291 405 305 399 328Z" fill="#96CCAE" fillOpacity=".75" />
      <circle cx="103" cy="94" r="5" fill="#F1D89A" /><circle cx="416" cy="183" r="5" fill="#A1D7BA" /><circle cx="210" cy="327" r="3" fill="#B9DCCA" />
      <path d="M390 64V92M376 78H404M80 280V296M72 288H88" stroke="#F1D89A" strokeWidth="2" strokeLinecap="round" />
      <circle cx="249" cy="189" r="122" fill="#FFF" fillOpacity=".045" />
      <circle cx="249" cy="189" r="94" fill="#FFF" fillOpacity=".045" />
    </svg>
    <div className="art-tile art-tile-main"><div className="art-icon"><HeartHandshake size={62} strokeWidth={1.35} /></div>
      <div className="art-line art-line-long" /><div className="art-line" />
    </div>
    <div className="art-tile art-tile-compass"><Compass size={28} strokeWidth={1.6} /></div>
    <div className="art-tile art-tile-check"><Check size={24} strokeWidth={2} /></div>
  </div>
}

const categories = ['wellbeing', 'academic', 'financial', 'accessibility', 'welfare', 'unsure'] satisfies Concern[]

export function Home() {
  const { snapshot } = useDemo()
  const { profile } = useAccount()
  const signedIn = profile?.role === 'student'
  const recent = signedIn ? studentCases(snapshot.state).slice().reverse().slice(0, 2) : []
  return <div className="wrap home">
    <section className="hero" aria-labelledby="home-heading">
      <div className="hero-copy">
        <div className="hero-label"><span /> The right support, at the right time</div>
        <h1 id="home-heading">You don’t have to<br className="hero-break" /> figure it out <em>alone.</em></h1>
        <p>Tell us what’s on your mind. We’ll help you find the right campus team and follow your request from there.</p>
        <div className="hero-actions">
          <Link className="button button-light" to="/request/new">Find the right support <ArrowRight size={19} /></Link>
          <Link className="button button-ghost-light" to="/requests">Track my requests <ChevronRight size={17} /></Link>
        </div>
      </div>
      <HeroArt />
    </section>
    <div className="home-note">
      <span><LockKeyhole size={17} /> You review what’s shared before sending.</span>
      <span><FlaskConical size={17} /> Demo mode · No real departments are contacted.</span>
    </div>
    <section className="home-section" aria-labelledby="support-heading">
      <div className="section-heading">
        <div><h2 id="support-heading">What can we help with?</h2><p>Choose a place to start. You can change your answer as you go.</p></div>
        <Link className="text-link" to="/support">Browse support directory <ArrowRight size={17} /></Link>
      </div>
      <div className="category-grid">
        {categories.map((concern) => {
          const { icon: Icon, color, description } = concernDetails[concern]
          return <Link className="category-card" key={concern} to={`/request/new?concern=${concern}`}>
            <span className={`feature-icon icon-${color}`}><Icon size={23} strokeWidth={1.75} /></span>
            <span className="category-copy"><strong>{concerns[concern]}</strong><span>{description}</span></span>
            <ChevronRight size={17} className="category-arrow" />
          </Link>
        })}
      </div>
    </section>
    <div className="home-bottom">
      <section className="panel home-panel">
        <h2>How it works</h2>
        <ol className="steps-list">
          <li><span className="feature-icon"><ClipboardList size={19} /></span><div><strong>Tell us what you need</strong><p>Choose a concern and how soon you’d like help.</p></div></li>
          <li><span className="feature-icon"><Compass size={19} /></span><div><strong>Review your suggested team</strong><p>See why we recommend it and choose what to share.</p></div></li>
          <li><span className="feature-icon"><ArrowDown size={19} /></span><div><strong>Follow your request</strong><p>Use your case reference to keep up with staff updates.</p></div></li>
        </ol>
      </section>
      <section className="panel home-panel">
        <div className="section-heading"><h2>Recent requests</h2><Link className="text-link" to="/requests">View all <ArrowRight size={16} /></Link></div>
        {recent.length ? recent.map((item) => <Link className="recent-row" key={item.id} to={`/requests/${item.id}`}>
          <div><strong>{concerns[item.concern]}</strong><small>{item.reference} · {prettyDate(item.updatedAt)}</small></div>
          <StatusBadge status={item.status} />
        </Link>) : <p className="muted">{signedIn ? 'New requests will appear here.' : 'Sign in to see your requests.'}</p>}
      </section>
    </div>
  </div>
}

export function SupportDirectory() {
  const [search, setSearch] = useState('')
  const teams = (Object.keys(departments) as DepartmentId[]).filter((id) =>
    [departments[id].name, departments[id].description, concerns[departmentConcerns[id]]].join(' ').toLowerCase().includes(search.trim().toLowerCase()),
  )
  return <div className="wrap page">
    <div className="page-heading"><h1>Support directory</h1><p>Explore the fictional support teams used in this demo.</p></div>
    <label className="search-field directory-search"><Search size={19} /><span className="sr-only">Search support teams</span>
      <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by support need or team" />
    </label>
    {teams.length ? <div className="directory-grid" aria-label="Support teams">
      {teams.map((id) => {
        const concern = departmentConcerns[id]
        const { icon: Icon, color } = concernDetails[concern]
        return <article className="panel directory-card" key={id}>
          <span className={`feature-icon icon-${color}`}><Icon size={24} /></span>
          <h2>{departments[id].name}</h2><p>{departments[id].description}</p>
          <Link to={`/request/new?concern=${concern}`} className="text-link" aria-label={`Start a request for ${departments[id].name}`}>Start a request <ArrowRight size={17} /></Link>
        </article>
      })}
    </div> : <EmptyState title="No support teams found"><p>Search for a broader term or clear your search.</p><button className="button button-outline" onClick={() => setSearch('')}>Clear search</button></EmptyState>}
  </div>
}
