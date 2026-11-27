import {NavLink} from 'react-router-dom'
import {motion} from 'framer-motion'
import {useMe} from '../../store/useStore'
import {NAV} from '../../app/routes'
export default function Sidebar() {
  const role = useMe().role
  return <nav className="side" aria-label="Main">{NAV[role].map(({path, label, icon: I}) => <NavLink key={path} to={`/${role}/${path}`} className="nl">{({isActive}) => <>{isActive && <motion.span layoutId="nav" className="pill-bg"/>}<I size={18}/><b>{label}</b></>}</NavLink>)}</nav>
}
