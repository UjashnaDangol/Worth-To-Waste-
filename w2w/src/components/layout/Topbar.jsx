import {useNavigate} from 'react-router-dom'
import {Leaf, LogOut} from 'lucide-react'
import {useStore, useMe} from '../../store/useStore'
import Notifications from './Notifications'

const ROLE_LABEL = {customer: 'Customer', business: 'Food business', org: 'Organization'}
export default function Topbar() {
  const me = useMe(), logout = useStore(s => s.logout), nav = useNavigate()
  return <header className="topbar">
    <div className="brand"><Leaf size={24}/><div>Waste2Worth<small>Reduce Waste. Create Value.</small></div></div>
    <button type="button" className="who whobtn" title="My profile" onClick={() => nav(`/${me.role}/profile`)} style={{marginLeft: 'auto'}}><span className="avatar" aria-hidden>{me.name.trim()[0]?.toUpperCase()}</span><div><b>{me.name}</b><small>{me.role === 'org' ? me.profile.type : ROLE_LABEL[me.role]}</small></div></button>
    <Notifications/>
    <button className="icon" title="Sign out" aria-label="Sign out" onClick={() => {logout(); nav('/login')}}><LogOut size={16}/></button>
  </header>
}
