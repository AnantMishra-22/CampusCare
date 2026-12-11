import { ArrowLeft, ArrowRight, Phone, ShieldAlert, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'

export function UrgentHelp({ resume }: { resume?: () => void }) {
  return <div className="wrap page narrow-page">
    {resume
      ? <button type="button" className="back-link" onClick={resume}><ArrowLeft size={17} /> Back to urgency choices</button>
      : <Link className="back-link" to="/"><ArrowLeft size={17} /> Student home</Link>}
    <section className="panel urgent-panel" aria-labelledby="urgent-heading">
      <span className="feature-icon urgent-icon"><ShieldAlert size={27} /></span>
      <h1 id="urgent-heading" tabIndex={-1}>Get immediate help</h1>
      <p>If you or someone else may be in immediate danger, call emergency services now.</p>
      <a className="button button-danger" href="tel:112"><Phone size={19} /> Call 112 in India</a>
      <p className="help-text">Outside India, call your local emergency number.</p>
      <div className="urgent-people"><UsersRound size={23} /><div><strong>Reach someone nearby</strong>
        <p>If you can do so safely, tell a trusted person nearby or an appropriate campus professional that you need help.</p></div></div>
      <div className="urgent-disclosure"><strong>CampusCare is a demonstration.</strong>
        <p>It cannot dispatch help or monitor messages. No support request was created on this screen.</p></div>
    </section>
    <section className="panel routine-panel">
      <h2>Looking for non-emergency support?</h2>
      <p>A demo support request can show how to reach a campus team for a concern that can wait.</p>
      {resume ? <button type="button" className="text-link" onClick={resume}>Continue with a non-emergency request <ArrowRight size={17} /></button>
        : <Link className="text-link" to="/request/new">Start a non-emergency request <ArrowRight size={17} /></Link>}
    </section>
  </div>
}
