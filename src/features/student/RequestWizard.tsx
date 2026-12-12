import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, Compass, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useDemo } from '../../app/demo'
import { useAccount } from '../../app/accounts'
import { errorMessage, Modal, Notice, PriorityBadge } from '../../components/ui'
import { chooseRoute, recommend } from '../../domain/routing.js'
import { concerns, departments, isOwnKey, urgencies } from '../../domain/types.js'
import type { Concern, RequestInput, Urgency } from '../../domain/types.js'
import { concernDetails } from './content'
import { UrgentHelp } from './UrgentHelp'

type Draft = Partial<Omit<RequestInput, 'submissionId' | 'consent' | 'urgency'>> & {
  urgency?: Exclude<Urgency, 'immediate'>
}

const steps = [
  ['Concern', 'What would you like help with?', 'Choose the concern you most want help with.'],
  ['Urgency', 'How soon do you need support?', 'Choose the answer that feels right for you.'],
  ['Preferences', 'How can the team support you?', 'You can leave any of these fields blank. Use fictional details in this demo.'],
  ['Recommendation', 'Your suggested support team', 'Review the recommendation before deciding where to send your request.'],
  ['Review', 'Review your request', 'Check the information the selected support team will receive in this demo.'],
] as const
const urgencyOptions: Urgency[] = ['routine', 'soon', 'today', 'unsure', 'immediate']

function Choice({ name, value, checked, change, children, danger = false }: {
  name: string; value: string; checked: boolean; change: () => void; children: ReactNode; danger?: boolean
}) {
  return <label className={`choice${danger ? ' choice-danger' : ''}`}>
    <input type="radio" name={name} value={value} checked={checked} onChange={change} />
    <span className="choice-content">{children}</span>
  </label>
}

export function RequestWizard() {
  const [params] = useSearchParams()
  const [draft, setDraft] = useState<Draft>(() => {
    const initial = params.get('concern')
    return isOwnKey(concerns, initial) ? { concern: initial } : {}
  })
  const [submissionId] = useState(() => globalThis.crypto.randomUUID())
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [consent, setConsent] = useState(false)
  const [immediate, setImmediate] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const activeScreen = immediate ? 'immediate' : step
  const previousScreen = useRef(activeScreen)
  const inFlight = useRef(false)
  const { submit } = useDemo()
  const { profile } = useAccount()
  const navigate = useNavigate()

  useEffect(() => {
    if (previousScreen.current === activeScreen) return
    previousScreen.current = activeScreen
    if (activeScreen === 'immediate') document.getElementById('urgent-heading')?.focus()
    else heading.current?.focus()
  }, [activeScreen])

  function update(patch: Partial<Draft>) {
    setDraft((previous) => ({ ...previous, ...patch }))
    setConsent(false)
    setError('')
  }

  function go(index: number) {
    setStep(index)
    setError('')
    window.scrollTo(0, 0)
  }

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step === 0 && !draft.concern) {
      setError('Choose your main concern to continue.')
      form.current?.querySelector<HTMLInputElement>('input[name=concern]')?.focus()
      return
    }
    if (step === 1 && !draft.urgency) {
      setError('Choose how soon you need support to continue.')
      form.current?.querySelector<HTMLInputElement>('input[name=urgency]')?.focus()
      return
    }
    if (step < 4) {
      go(step + 1)
      return
    }
    if (!consent) {
      setError('Confirm what will be shared before sending your request.')
      form.current?.querySelector<HTMLInputElement>('input[name=consent]')?.focus()
      return
    }
    if (inFlight.current || !draft.concern || !draft.urgency) return
    inFlight.current = true
    try {
      const item = submit({ ...draft, concern: draft.concern, urgency: draft.urgency, submissionId, consent })
      navigate(`/requests/${item.id}/confirmation`, { replace: true })
    } catch (problem) {
      inFlight.current = false
      setError(errorMessage(problem))
    }
  }

  if (immediate) return <UrgentHelp resume={() => {
    update({ urgency: undefined, routeChoice: undefined })
    setImmediate(false)
    window.scrollTo(0, 0)
  }} />

  const recommendation = draft.concern && draft.urgency ? recommend({
    concern: draft.concern, urgency: draft.urgency, secondaryConcern: draft.secondaryConcern,
  }) : undefined
  const baseRoute = recommendation?.immediateHelp === false ? recommendation : undefined
  const route = baseRoute ? chooseRoute(baseRoute, draft.routeChoice) : undefined
  const [label, title, description] = steps[step]!

  return <div className="wrap page wizard-page">
    <div className="wizard-kicker"><Link className="back-link" to="/"><ChevronLeft size={17} /> Student home</Link><span>Support request</span></div>
    <div className="wizard-grid">
      <aside className="wizard-aside" aria-label="Request progress">
        <p className="wizard-aside-title">Support request</p>
        <ol className="stepper">
          {steps.map(([name], index) => <li key={name} className={index === step ? 'step-current' : ''} aria-current={index === step ? 'step' : undefined}>
            <span className="step-number">{index < step ? <Check size={16} /> : index + 1}</span>
            {index < step ? <button type="button" onClick={() => go(index)}>{name}</button> : <span>{name}</span>}
          </li>)}
        </ol>
        <div className="aside-note"><LockKeyhole size={17} /><span>Share only what you’re comfortable sharing. Use fictional details.</span></div>
      </aside>
      <section className="panel wizard-panel">
        <div className="wizard-progress"><span>Step {step + 1} of {steps.length}</span><span>{label}</span></div>
        <div className="progress-track" aria-hidden="true"><span style={{ width: `${(step + 1) * 20}%` }} /></div>
        <div className="wizard-heading"><h1 ref={heading} tabIndex={-1}>{title}</h1><p>{description}</p></div>
        <form ref={form} onSubmit={advance}>
          {error && <div id="wizard-error"><Notice kind="error">{error}</Notice></div>}
          {step === 0 && <>
            <fieldset className="choices concern-choices" aria-describedby={error ? 'wizard-error' : undefined}>
              <legend className="sr-only">Main concern</legend>
              {(Object.keys(concerns) as Concern[]).map((concern) => {
                const { icon: Icon, color, description } = concernDetails[concern]
                return <Choice key={concern} name="concern" value={concern} checked={draft.concern === concern} change={() => update({
                  concern, routeChoice: undefined, secondaryConcern: draft.secondaryConcern === concern ? undefined : draft.secondaryConcern,
                })}>
                  <span className={`feature-icon icon-${color}`}><Icon size={20} /></span>
                  <span><strong>{concerns[concern]}</strong><small>{description}</small></span>
                </Choice>
              })}
            </fieldset>
            <label className="field">Secondary concern <span className="optional">(optional)</span>
              <select value={draft.secondaryConcern ?? ''} onChange={(event) => update({ secondaryConcern: (event.target.value || undefined) as Concern | undefined, routeChoice: undefined })}>
                <option value="">No secondary concern</option>
                {(Object.keys(concerns) as Concern[]).filter((concern) => concern !== draft.concern && concern !== 'unsure')
                  .map((concern) => <option key={concern} value={concern}>{concerns[concern]}</option>)}
              </select>
            </label>
          </>}
          {step === 1 && <fieldset className="choices" aria-describedby={error ? 'wizard-error' : undefined}>
            <legend className="sr-only">How soon do you need support?</legend>
            {urgencyOptions.map((urgency) => <Choice key={urgency} name="urgency" value={urgency} checked={draft.urgency === urgency} danger={urgency === 'immediate'} change={() => {
              if (urgency === 'immediate') {
                setImmediate(true)
                window.scrollTo(0, 0)
              } else update({ urgency, routeChoice: undefined })
            }}><strong>{urgencies[urgency]}</strong>{urgency === 'immediate' && <small>Open immediate-help guidance.</small>}</Choice>)}
          </fieldset>}
          {step === 2 && <div className="fields">
            <label className="field">Contact preference
              <select value={draft.contactPreference ?? ''} onChange={(event) => update({ contactPreference: (event.target.value || undefined) as Draft['contactPreference'] })}>
                <option value="">No preference</option><option value="portal">Portal message</option><option value="email">Email preference (simulated)</option>
              </select>
            </label>
            <label className="field">Accessibility needs
              <input value={draft.accessibilityNeeds ?? ''} maxLength={250} onChange={(event) => update({ accessibilityNeeds: event.target.value })} />
            </label>
            <label className="field">Preferred appointment time
              <input value={draft.appointmentPreference ?? ''} maxLength={120} onChange={(event) => update({ appointmentPreference: event.target.value })} placeholder="For example, weekday afternoons" aria-describedby="appointment-help" />
              <small id="appointment-help">This is a preference. No appointment is booked.</small>
            </label>
            <label className="field">Short note
              <textarea value={draft.note ?? ''} rows={4} maxLength={500} onChange={(event) => update({ note: event.target.value })} aria-describedby="note-help" />
              <small id="note-help">Avoid including medical or identifying details. {draft.note?.length ?? 0}/500 characters.</small>
            </label>
          </div>}
          {step === 3 && route && baseRoute && <>
            <div className="recommendation">
              <span className="feature-icon"><Compass size={25} /></span>
              <div><PriorityBadge priority={route.priority} /><h2>{departments[route.departmentId].name}</h2><p>{route.explanation}</p></div>
            </div>
            <p className="muted">Staff can review and change the route. Track your request in the portal to see updates.</p>
            <fieldset className="choices compact-choices">
              <legend>How would you like to proceed?</legend>
              <Choice name="route" value="suggested" checked={!draft.routeChoice || draft.routeChoice === 'suggested'} change={() => update({ routeChoice: 'suggested' })}>
                <strong>Use the suggested team</strong>
              </Choice>
              <Choice name="route" value="human_review" checked={draft.routeChoice === 'human_review'} change={() => update({ routeChoice: 'human_review' })}>
                <strong>Ask staff to review my route</strong>
              </Choice>
              {baseRoute.alternativeDepartmentId && <Choice name="route" value="alternative" checked={draft.routeChoice === 'alternative'} change={() => update({ routeChoice: 'alternative' })}>
                <strong>Choose {departments[baseRoute.alternativeDepartmentId].name}</strong>
              </Choice>}
            </fieldset>
          </>}
          {step === 4 && route && draft.concern && draft.urgency && <>
            <dl className="review-list">
              <div><dt>Demo student</dt><dd>{profile?.displayName}</dd></div>
              <div><dt>Main concern</dt><dd>{concerns[draft.concern]} <button type="button" className="text-link" onClick={() => go(0)} aria-label="Edit concern">Edit</button></dd></div>
              {draft.secondaryConcern && <div><dt>Secondary concern</dt><dd>{concerns[draft.secondaryConcern]}</dd></div>}
              <div><dt>Urgency</dt><dd>{urgencies[draft.urgency]} <button type="button" className="text-link" onClick={() => go(1)} aria-label="Edit urgency">Edit</button></dd></div>
              <div><dt>Team</dt><dd>{departments[route.departmentId].name} <button type="button" className="text-link" onClick={() => go(3)} aria-label="Edit route">Edit</button></dd></div>
              <div><dt>Priority</dt><dd><PriorityBadge priority={route.priority} /></dd></div>
              <div><dt>Routing reason</dt><dd>{route.explanation}</dd></div>
              <div><dt>Human route review</dt><dd>{route.needsHumanReview ? 'Requested' : 'Standard staff review'}</dd></div>
              <div><dt>Contact preference</dt><dd>{draft.contactPreference === 'email' ? 'Email preference (simulated)' : draft.contactPreference === 'portal' ? 'Portal message' : 'No preference'}
                <button type="button" className="text-link" onClick={() => go(2)} aria-label="Edit preferences">Edit</button></dd></div>
              {draft.accessibilityNeeds?.trim() && <div><dt>Accessibility needs</dt><dd>{draft.accessibilityNeeds.trim()}</dd></div>}
              {draft.appointmentPreference?.trim() && <div><dt>Appointment preference</dt><dd>{draft.appointmentPreference.trim()}</dd></div>}
              {draft.note?.trim() && <div><dt>Short note</dt><dd>{draft.note.trim()}</dd></div>}
            </dl>
            <p className="muted">The demo also records your reference, status and submission time. No real department will receive this information.</p>
            <label className="consent"><input type="checkbox" name="consent" checked={consent} aria-describedby={error ? 'wizard-error' : undefined} onChange={(event) => {
              setConsent(event.target.checked)
              setError('')
            }} /><span>I reviewed this information and agree to share it with the selected team in the demo.</span></label>
          </>}
          <div className="wizard-actions">
            {step > 0 && <button type="button" className="button button-outline" onClick={() => go(step - 1)}><ArrowLeft size={17} /> Back</button>}
            <button type="button" className="button button-quiet cancel-request" onClick={() => setCancelOpen(true)}>Cancel<span className="sr-only"> request</span></button>
            <button className="button button-primary" type="submit">{step === 4 ? 'Send demo request' : 'Next'} {step === 4 ? <ShieldCheck size={18} /> : <ArrowRight size={18} />}</button>
          </div>
        </form>
      </section>
    </div>
    {cancelOpen && <Modal title="Cancel this request?" onClose={() => setCancelOpen(false)}>
      <p>Your draft will be discarded.</p><div className="modal-actions">
        <button type="button" className="button button-outline" onClick={() => setCancelOpen(false)}>Keep editing</button>
        <Link to="/" className="button button-danger">Discard draft</Link>
      </div>
    </Modal>}
  </div>
}
