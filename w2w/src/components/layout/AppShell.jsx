import {useEffect} from 'react'
import {Outlet, Navigate, useLocation} from 'react-router-dom'
import {useStore, useMe} from '../../store/useStore'
import Topbar from './Topbar'
import Sidebar from './Sidebar'
import ImpactBanner from './ImpactBanner'
export default function AppShell() {
  const me = useMe(), tick = useStore(s => s.tick), {pathname} = useLocation()
  useEffect(() => {const t = setInterval(tick, 2500); return () => clearInterval(t)}, [tick])
  if (!me) return <Navigate to="/login" replace/>
  /* a signed-in user can only open their own role's area */
  if (pathname.split('/')[1] !== me.role) return <Navigate to={'/' + me.role} replace/>
  return <div className="shell"><Topbar/><div className="body"><Sidebar/><main><ImpactBanner/><Outlet/></main></div></div>
}
