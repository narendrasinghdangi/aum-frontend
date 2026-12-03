import { useEffect, useRef, useState } from 'react'
import './App.css'

const PHONE_DISPLAY = '+91 91718 56791'
const PHONE_TEL = '+919171856791'
const WA_CHAT = 'https://wa.me/919171856791?text=' + encodeURIComponent('Hello Aum Infra, I would like to enquire about your services.')
const WA_CATALOG = 'https://wa.me/c/919171856791'

// Source: WhatsApp Business catalog (+91 91718 56791). Prices are INR, as listed there.
// [TO CONFIRM] prices/offers with the business owner before going live; they change often.
const BIO = 'Construction & Civil Engineering Experts. We provide Building Construction, Project Supervision, Quantity Surveying, Estimation, Kota Stone Flooring, Structural Consultancy, Vastu Guidance, Renovation & Technical Support for Residential, Commercial & Industrial Projects. Committed to quality, durability, transparency & timely delivery.'
const SERVICES = [
  { icon: '🧰', slug: 'site-supervision', title: 'Site Supervision', photos: [18, 29, 33, 1, 2, 4, 24, 25], price: 1599, mrp: 2000,
    intro: 'Professional site supervision by qualified engineers, ensuring work is executed as per approved drawings, specifications and quality standards.',
    scope: ['Regular Site Visits and Monitoring', 'Supervision by Experienced Engineers', 'Quality Assurance and Workmanship Control', 'Verification of Drawings and Specifications', 'Material Inspection and Quantity Checking', 'Coordination with Contractors and Vendors', 'Progress Tracking and Reporting', 'Ensuring Safety and Compliance Standards'],
    tag: 'Ensuring Quality Construction Through Professional Engineering Supervision.' },
  { icon: '🏗️', slug: 'construction-with-material', title: 'Construction with Material', photos: [30, 22, 23, 41, 31, 24, 25, 26, 27, 28], price: 1399, mrp: 1599,
    intro: 'End-to-end construction with complete material supply, ensuring superior quality, timely execution and cost-effective delivery, from foundation to finishing.',
    scope: ['Turnkey Construction Solutions', 'Residential, Commercial, and Industrial Construction', 'Complete Material Supply and Procurement', 'Foundation, RCC, and Masonry Works', 'Plastering, Flooring, and Finishing Works', 'Electrical, Plumbing, and Waterproofing Works', 'Quality Control and Site Supervision', 'On-Time Project Execution'],
    tag: 'Building Excellence with Quality Materials and Trusted Workmanship.' },
  { icon: '🛋️', slug: 'interior-designing', title: 'Interior Designing', photos: [5, 3, 6, 7, 8, 32, 34, 35, 36, 37, 38, 39, 40, 43, 44, 45, 42, 46, 47, 48], price: 3999, mrp: 5000,
    intro: 'Innovative, functional interior design that combines aesthetics, comfort and practicality, tailored to your lifestyle and requirements.',
    scope: ['Residential Interior Design', 'Commercial and Office Interior Design', 'Space Planning and Layout Design', 'Modular Kitchen Design', 'Bedroom, Living Room, and Bathroom Interiors', 'False Ceiling and Lighting Design', 'Furniture and Material Selection', '3D Interior Visualization and Working Drawings'],
    tag: 'Transforming Spaces with Creative, Functional, and Elegant Interior Solutions.' },
  { icon: '🏛️', slug: '3d-elevation-working-drawings', title: '3D Elevation and Working Drawings', photos: [15, 16, 14], price: 12999, mrp: 15000,
    intro: 'Creative, technically detailed elevation designs with comprehensive working drawings for smooth and accurate project execution.',
    scope: ['2D & 3D Elevation Design', 'Front, Side, and Rear Elevations', 'Detailed Elevation Working Drawings', 'Material and Finishing Details', 'Architectural Sections and Construction Details', 'Door, Window, and Cladding Details', 'Dimensions and Level Markings', 'Drawings for Site Execution and Coordination'],
    tag: 'Creating Elegant Elevations with Precise Working Drawings for Seamless Construction.' },
  { icon: '🚰', slug: 'plumbing-drawing', title: 'Plumbing Drawing', photos: [19, 20, 21], price: 1599, mrp: 2000,
    intro: 'Detailed plumbing design and drawings for residential, commercial and industrial projects: efficient water supply, proper drainage and compliance with applicable standards.',
    scope: ['Water Supply Layout Drawings', 'Drainage and Sewage System Drawings', 'Sanitary Fixture Layouts', 'Rainwater Harvesting and Storm Water Drainage Plans', 'Pipe Routing and Isometric Drawings', 'Overhead and Underground Tank Details', 'Pump and Plumbing System Design', 'Plumbing Drawings for Approval and Site Execution'],
    tag: 'Delivering Efficient, Hygienic, and Sustainable Plumbing Solutions.' },
  { icon: '💡', slug: 'electrical-layout-planning', title: 'Electrical Layout / Planning', photos: [], price: 1599, mrp: 2000,
    intro: 'Comprehensive electrical drawing and design for residential, commercial and industrial projects, ensuring safety, functionality and efficient power distribution.',
    scope: ['Electrical Layout Plans', 'Lighting and Power Point Drawings', 'Single Line Diagrams (SLD)', 'Load Calculation and Distribution Design', 'Panel Board and Circuit Layouts', 'Earthing and Lightning Protection Drawings', 'Cable Routing and Wiring Details', 'Electrical Drawings for Approval and Execution'],
    tag: 'Providing Reliable, Efficient, and Safe Electrical Design Solutions.' },
  { icon: '📐', slug: 'structural-drawings', title: 'Structural Drawings', photos: [12, 10, 13], price: 8999, mrp: 10000,
    intro: 'Safe, economical and efficient structural design for residential, commercial and industrial projects, developed per relevant codes for strength, stability and durability.',
    scope: ['RCC Structural Design', 'Steel Structure Design', 'Foundation Design', 'Beam, Column & Slab Design', 'Structural Analysis & Calculations', 'Earthquake-Resistant Design', 'Reinforcement Detailing & Bar Bending Schedules', 'Structural Drawings for Execution'],
    tag: 'Delivering Safe, Strong, and Sustainable Structures with Engineering Excellence.' },
  { icon: '📋', slug: '2d-planning-floor-plan', title: '2D Planning / Floor Plan', photos: [17, 9, 11], price: 2599, mrp: 3000,
    intro: 'Accurate and functional 2D architectural plans for residential, commercial and industrial projects, optimized for space and ventilation and compliant with building standards.',
    scope: [], tag: '' },
]
const img = (n) => `/gallery/p${String(n).padStart(2, '0')}.jpg`
const inr = (n) => '₹' + n.toLocaleString('en-IN')

const STEPS = [
  ['Message us', 'Tell us about your project on WhatsApp.'],
  ['Site discussion', 'We understand your requirements and scope.'],
  ['Proposal', 'You receive a clear plan and estimate.'],
  ['Execution', 'Work begins with regular updates.'],
]

function Tilt3D({ children }) {
  const ref = useRef(null)
  const move = (e) => {
    const el = ref.current, r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `rotateY(${x * 24}deg) rotateX(${-y * 18}deg)`
  }
  const reset = () => { ref.current.style.transform = '' }
  return (
    <div className="stage3d" onPointerMove={move} onPointerLeave={reset} onPointerUp={reset}>
      <div className="frame3d" ref={ref}>{children}</div>
    </div>
  )
}

function BgVideo() {
  const ref = useRef(null)
  const [muted, setMuted] = useState(true)
  const [blocked, setBlocked] = useState(false)
  useEffect(() => {
    const v = ref.current
    v.volume = 0.15 // low volume
    const sync = () => { setMuted(v.muted); if (!v.muted) setBlocked(false) }
    v.addEventListener('volumechange', sync)
    // Sound on by default. Browsers block autoplay with sound until the visitor interacts,
    // so if that is refused we start muted and turn sound on at the first click/key/touch.
    const events = ['pointerdown', 'mousedown', 'click', 'keydown', 'touchstart', 'touchend']
    const unlock = () => { v.muted = false; v.play().catch(() => {}); off() }
    const off = () => events.forEach((e) => window.removeEventListener(e, unlock))
    v.muted = false
    v.play().catch(() => {
      setBlocked(true)
      v.muted = true
      v.play().catch(() => {})
      events.forEach((e) => window.addEventListener(e, unlock, { once: true }))
    })
    return () => { v.removeEventListener('volumechange', sync); off() }
  }, [])
  const toggle = (e) => {
    e.stopPropagation()
    const v = ref.current
    v.muted = !v.muted
    v.volume = 0.15
    if (!v.muted) v.play().catch(() => {})
  }
  return (
    <>
      <video ref={ref} className="bg-video" src="/gallery/showcase.mp4" autoPlay loop playsInline preload="auto" aria-hidden="true" />
      {blocked && muted && <div className="sound-prompt" role="status">🔊 Click or tap anywhere to play sound</div>}
      <button className="sound-btn" onClick={toggle} onPointerDown={(e) => e.stopPropagation()} aria-pressed={!muted} aria-label={muted ? 'Turn background video sound on (low volume)' : 'Mute background video'}>
        {muted ? '🔇 Sound off' : '🔈 Sound on'}
      </button>
    </>
  )
}

function useRoute() {
  const get = () => (location.hash.startsWith('#/services/') ? location.hash.slice('#/services/'.length) : null)
  const [r, setR] = useState(get)
  useEffect(() => {
    const h = () => { setR(get()); if (get()) window.scrollTo(0, 0) }
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  return r
}

function ServicePage({ s }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    document.title = `${s.title} | Aum Infra and Consultancy Services`
    return () => { document.title = 'Aum Infra and Consultancy Services' }
  }, [s])
  const enquiry = 'https://wa.me/919171856791?text=' + encodeURIComponent(`Hello Aum Infra, I would like to enquire about: ${s.title}`)
  const others = SERVICES.filter((x) => x.slug !== s.slug)
  return (
    <>
      <header className="nav">
        <a className="brand" href="#/">AUM <span>Infra</span></a>
        <nav><a href="#/">Home</a><a href="#services" onClick={() => setTimeout(() => document.getElementById('services')?.scrollIntoView(), 50)}>All Services</a></nav>
        <a className="btn btn-sm" href={enquiry} target="_blank" rel="noreferrer">WhatsApp</a>
      </header>
      <main className="svc-page">
        <p className="crumb"><a href="#/">Home</a> / <a href="#services">Services</a> / {s.title}</p>
        <h1>{s.title}</h1>
        <p className="price big"><strong>{inr(s.price)}</strong> <del>{inr(s.mrp)}</del></p>
        <div className="svc-layout">
          <div>
            {s.photos.length > 0 ? (
              <div className="gal">
                <img className="gal-main" src={img(s.photos[i])} alt={`${s.title} ${i + 1}`} />
                <div className="gal-thumbs">
                  {s.photos.map((n, k) => (
                    <button key={n} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}>
                      <img src={img(n)} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
                {s.video && <video className="gal-video" src="/gallery/work.mp4" controls preload="none" />}
              </div>
            ) : <div className="no-photo"><span aria-hidden="true">{s.icon}</span><p>Photos coming soon.</p></div>}
          </div>
          <div className="svc-info">
            <p className="lead-sm">{s.intro}</p>
            {s.scope.length > 0 && (<><h2>Scope of Services</h2><ul className="scope">{s.scope.map((x) => <li key={x}>{x}</li>)}</ul></>)}
            {s.tag && <p className="tag">{s.tag}</p>}
            <div className="actions">
              <a className="btn" href={enquiry} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
              <a className="btn btn-ghost" href={`tel:${PHONE_TEL}`}>Call {PHONE_DISPLAY}</a>
            </div>
          </div>
        </div>
        <h2 className="more-h">Other Services</h2>
        <div className="other">
          {others.map((o) => <a key={o.slug} href={`#/services/${o.slug}`}>{o.title}</a>)}
        </div>
      </main>
      <footer>© Aum Infra and Consultancy Services</footer>
    </>
  )
}

export default function App() {
  const route = useRoute()
  const current = route && SERVICES.find((x) => x.slug === route)
  if (current) return <ServicePage key={current.slug} s={current} />
  return (
    <>
      <header className="nav">
        <a className="brand" href="#top">AUM <span>Infra</span></a>
        <nav>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#process">Process</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="btn btn-sm" href={WA_CHAT} target="_blank" rel="noreferrer">WhatsApp</a>
      </header>

      <main id="top">
        <section id="services" className="section">
          <h1 className="top-h">Aum Infra and Consultancy Services</h1>
          <div className="actions center top-actions">
            <a className="btn" href={WA_CHAT} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
            <a className="btn btn-ghost" href={WA_CATALOG} target="_blank" rel="noreferrer">View catalog</a>
          </div>
          <h2>Our Services</h2>
          <div className="grid">
            {SERVICES.map((s) => (
              <a className="card" key={s.slug} href={`#/services/${s.slug}`}>
                {s.photos.length > 0
                  ? <img className="cover" src={img(s.photos[0])} alt={s.title} loading="lazy" />
                  : <div className="icon" aria-hidden="true">{s.icon}</div>}
                <h3>{s.title}</h3>
                <p className="clamp">{s.intro}</p>
                <p className="price"><strong>{inr(s.price)}</strong> <del>{inr(s.mrp)}</del></p>
                <span className="more">View details →</span>
              </a>
            ))}
          </div>
          <p className="note">Click a service for its full page with photos. Prices as listed on our <a href={WA_CATALOG} target="_blank" rel="noreferrer">WhatsApp catalog</a>.</p>
        </section>

        <section className="section showcase">
          <h2>Our Work</h2>
          <Tilt3D><BgVideo /></Tilt3D>
          <p className="hint">Tilt your phone or drag on the screen</p>
        </section>

        <section id="about" className="section about">
          <h2>About Us</h2>
          <p>
            {BIO}
          </p>
        </section>

        <section id="process" className="section">
          <h2>How We Work</h2>
          <ol className="steps">
            {STEPS.map(([t, d], i) => (
              <li key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </section>

        <section id="contact" className="section contact">
          <h2>Get in Touch</h2>
          <p>Call or message us for a free discussion about your project.</p>
          <div className="actions center">
            <a className="btn" href={WA_CHAT} target="_blank" rel="noreferrer">WhatsApp {PHONE_DISPLAY}</a>
            <a className="btn btn-ghost" href={`tel:${PHONE_TEL}`}>Call {PHONE_DISPLAY}</a>
          </div>
        </section>
      </main>

      <footer>© Aum Infra and Consultancy Services</footer>
    </>
  )
}
