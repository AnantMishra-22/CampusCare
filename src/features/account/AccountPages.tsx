import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, BriefcaseBusiness, GraduationCap, LockKeyhole, LogOut, Pencil, UserRound } from 'lucide-react'
import { Link, Navigate, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAccount } from '../../app/accounts'
import { errorMessage, Notice } from '../../components/ui'
import { DEMO_PASSWORD, demoEmail } from '../../data/accounts.js'
import type { AccountProfile, AccountRole } from '../../data/accounts.js'

const roleNames = { student: 'Student', staff: 'Staff' }

export function RequireRole({ role }: { role: AccountRole }) {
  const { profile } = useAccount()
  const { pathname, search } = useLocation()
  const query = new URLSearchParams({ role, next: pathname + search })
  return profile?.role === role ? <Outlet /> : <Navigate to={`/login?${query}`} replace />
}

function returnPath(role: AccountRole, next: string | null) {
  const fallback = role === 'staff' ? '/staff' : '/'
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return fallback
  const pathname = next.split(/[?#]/, 1)[0]!
  if (role === 'staff') return pathname === '/staff' || pathname.startsWith('/staff/') ? next : fallback
  return pathname === '/profile' || pathname === '/request/new' || pathname === '/requests' || pathname.startsWith('/requests/')
    ? next : fallback
}

export function LoginPage() {
  const [params] = useSearchParams()
  const role = params.get('role') === 'staff' ? 'staff' : 'student'
  const { profile } = useAccount()
  const destination = returnPath(role, params.get('next'))
  if (profile?.role === role) return <Navigate to={destination} replace />
  return <LoginForm key={role} role={role} destination={destination} />
}

function LoginForm({ role, destination }: { role: AccountRole; destination: string }) {
  const { signIn } = useAccount()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const signInButton = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()
  const roleName = roleNames[role]
  const RoleIcon = role === 'student' ? GraduationCap : BriefcaseBusiness

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      signIn(role, email, password)
      navigate(destination, { replace: true })
    } catch (problem) {
      setError(errorMessage(problem))
    }
  }

  return <div className="wrap page account-page">
    <section className="panel account-panel" aria-labelledby="login-title">
      <div className="account-heading"><span className="feature-icon"><RoleIcon size={24} /></span>
        <h1 id="login-title">{roleName} sign-in</h1>
        <p>Use a fictional CampusCare account to access the {role === 'student' ? 'student portal' : 'staff workspace'}.</p>
      </div>
      <nav className="segmented" aria-label="Sign-in role">
        {(['student', 'staff'] as const).map((item) =>
          item === role ? <span key={item} aria-current="page">{roleNames[item]}</span>
            : <Link key={item} to={`/login?role=${item}`}>{roleNames[item]}</Link>,
        )}
      </nav>
      <form onSubmit={submit} className="account-form">
        {error && <Notice kind="error">{error}</Notice>}
        <label className="field">Demo email
          <input type="email" value={email} onChange={(event) => { setEmail(event.target.value); setError('') }} autoComplete="username" required />
        </label>
        <label className="field">Password
          <input type="password" value={password} onChange={(event) => { setPassword(event.target.value); setError('') }} autoComplete="current-password" required />
        </label>
        <button ref={signInButton} className="button button-primary login-submit" type="submit">Sign in <ArrowRight size={17} /></button>
      </form>
      <div className="account-help">
        <LockKeyhole size={18} /><div><strong>Fictional accounts only</strong><p>Fill in the sample credentials to try this role.</p>
          <button className="text-link" type="button" onClick={() => {
            setEmail(demoEmail(role))
            setPassword(DEMO_PASSWORD)
            setError('')
            signInButton.current?.focus()
          }}>Use demo credentials</button>
        </div>
      </div>
    </section>
  </div>
}

export function ProfilePage() {
  const { profile } = useAccount()
  return profile ? <Profile key={profile.id} profile={profile} /> : null
}

function Profile({ profile }: { profile: AccountProfile }) {
  const { updateProfile, signOut } = useAccount()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile.displayName)
  const [detail, setDetail] = useState(profile.detail)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState<{ saved: boolean }>()
  const editButton = useRef<HTMLButtonElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  const previousEditing = useRef(editing)
  const navigate = useNavigate()
  const detailLabel = profile.role === 'student' ? 'Programme' : 'Job title'

  useEffect(() => {
    if (previousEditing.current === editing) return
    previousEditing.current = editing
    if (editing) nameInput.current?.focus()
    else editButton.current?.focus()
  }, [editing])

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const { saved } = updateProfile({ displayName: name, detail })
      setFeedback({ saved })
      setEditing(false)
    } catch (problem) {
      setError(errorMessage(problem))
    }
  }

  return <div className={`account-page ${profile.role === 'student' ? 'wrap page' : 'staff-profile-page'}`}>
    <section className="panel account-panel" aria-labelledby="profile-title">
      <div className="account-heading"><span className="feature-icon"><UserRound size={24} /></span>
        <h1 id="profile-title">My profile</h1><p>View and update your {profile.role} demo profile.</p>
      </div>
      {feedback && <Notice kind={feedback.saved ? 'success' : 'info'}>{feedback.saved ? 'Profile updated.' : 'Profile updated for this page. Browser storage is unavailable.'}</Notice>}
      {editing ? <form className="account-form" onSubmit={save}>
        {error && <Notice kind="error">{error}</Notice>}
        <label className="field">Display name<input ref={nameInput} value={name} onChange={(event) => { setName(event.target.value); setError('') }} required maxLength={80} /></label>
        <label className="field">{detailLabel} <span className="optional">(optional)</span>
          <input value={detail} onChange={(event) => setDetail(event.target.value)} maxLength={100} />
        </label>
        <p className="help-text">Use fictional details. Your demo email and role stay fixed.</p>
        <div className="action-row">
          <button type="submit" className="button button-primary">Save changes</button>
          <button type="button" className="button button-outline" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </form> : <>
        <dl className="review-list">
          <div><dt>Display name</dt><dd>{profile.displayName}</dd></div>
          <div><dt>Demo email</dt><dd>{profile.email}</dd></div>
          <div><dt>Role</dt><dd>{roleNames[profile.role]}</dd></div>
          <div><dt>{detailLabel}</dt><dd>{profile.detail || 'Not provided'}</dd></div>
        </dl>
        <div className="action-row profile-actions">
          <button ref={editButton} type="button" className="button button-primary" onClick={() => {
            setName(profile.displayName)
            setDetail(profile.detail)
            setError('')
            setFeedback(undefined)
            setEditing(true)
          }}><Pencil size={16} /> Edit profile</button>
          <button type="button" className="button button-outline" onClick={() => {
            signOut()
            navigate(`/login?role=${profile.role}`, { replace: true })
          }}><LogOut size={16} /> Sign out</button>
        </div>
      </>}
    </section>
  </div>
}
