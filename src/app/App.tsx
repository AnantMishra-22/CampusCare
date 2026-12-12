import { useEffect, useRef } from 'react'
import { CircleAlert, FlaskConical, PanelsTopLeft, UserRound } from 'lucide-react'
import { Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { DemoProvider, useDemo } from './demo'
import { AccountProvider, useAccount } from './accounts'
import { ThemeProvider, ThemeToggle } from './preferences'
import { Brand, EmptyState, Notice } from '../components/ui'
import { Home, SupportDirectory } from '../features/student/Home'
import { RequestWizard } from '../features/student/RequestWizard'
import { UrgentHelp } from '../features/student/UrgentHelp'
import { RequestDetail, RequestList } from '../features/student/Requests'
import { Notifications } from '../features/student/Notifications'
import { StaffCase, StaffQueue, StaffShell } from '../features/staff/Staff'
import { LoginPage, ProfilePage, RequireRole } from '../features/account/AccountPages'

export function PersistenceNotice() {
  const { snapshot: { persistence } } = useDemo()
  if (persistence === 'saved') return null
  return <Notice kind={persistence === 'session_only' ? 'error' : 'info'}>
    {persistence === 'session_only'
      ? 'Browser storage is unavailable. Changes last until you reload or close this tab.'
      : 'Stored demo data could not be read. The original demo cases were restored.'}
  </Notice>
}

function StudentShell() {
  const { profile } = useAccount()
  const student = profile?.role === 'student' ? profile : undefined
  return <div className="student-shell">
    <header className="site-header">
      <div className="site-header-inner wrap">
        <Brand />
        <nav aria-label="Student navigation" className="student-nav">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/requests">My requests</NavLink>
          <NavLink to="/support">Support directory</NavLink>
          {student && <Notifications />}
          {student ? <NavLink className="student-account-link" to="/profile" aria-label="My profile"><span className="profile-nav-prefix">My&nbsp;</span>Profile</NavLink>
            : <Link className="student-account-link" to="/login?role=student">Sign in</Link>}
        </nav>
        <div className="header-actions">
          <NavLink to="/urgent-help" className="urgent-link"><CircleAlert size={17} /> <span>Urgent help</span></NavLink>
          <Link to="/staff" className="button button-outline button-small role-switch"><PanelsTopLeft size={16} /> Staff demo</Link>
        </div>
      </div>
    </header>
    <main id="main-content" tabIndex={-1}>
      <div className="wrap persistence"><PersistenceNotice /></div>
      <Outlet />
    </main>
    <footer className="site-footer">
      <div className="wrap footer-content">
        <div><Brand /><p>Independent student innovation prototype.</p></div>
        <div className="footer-meta"><span><FlaskConical size={16} /> Demo mode · Fictional data only</span>
          {student && <span><UserRound size={16} /> {student.displayName}</span>}<ThemeToggle /></div>
      </div>
    </footer>
  </div>
}

function RouteFocus() {
  const { pathname } = useLocation()
  const previous = useRef(pathname)
  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    window.scrollTo(0, 0)
    const heading = document.querySelector<HTMLElement>('h1')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus({ preventScroll: true })
  }, [pathname])
  return null
}

export function App() {
  return <ThemeProvider><AccountProvider><DemoProvider>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <RouteFocus />
    <Routes>
      <Route element={<StudentShell />}>
        <Route index element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireRole role="student" />}>
          <Route path="/request/new" element={<RequestWizard />} />
          <Route path="/requests" element={<RequestList />} />
          <Route path="/requests/:id/confirmation" element={<RequestDetail confirmation />} />
          <Route path="/requests/:id" element={<RequestDetail />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="/support" element={<SupportDirectory />} />
        <Route path="/urgent-help" element={<UrgentHelp />} />
        <Route path="*" element={<div className="wrap page">
          <h1>Page unavailable</h1><EmptyState title="This page could not be found"><Link className="button button-primary" to="/">Go to student home</Link></EmptyState>
        </div>} />
      </Route>
      <Route element={<RequireRole role="staff" />}>
        <Route element={<StaffShell />}>
          <Route path="/staff" element={<StaffQueue />} />
          <Route path="/staff/cases/:id" element={<StaffCase />} />
          <Route path="/staff/profile" element={<ProfilePage />} />
        </Route>
      </Route>
    </Routes>
  </DemoProvider></AccountProvider></ThemeProvider>
}
