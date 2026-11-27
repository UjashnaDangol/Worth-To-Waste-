import {useState, useEffect, useRef} from 'react'
import {useNavigate} from 'react-router-dom'
import {Bell, BellOff, ShoppingBag, HeartHandshake, Star, Sparkles, X, CheckCheck, Trash2} from 'lucide-react'
import {motion, AnimatePresence} from 'framer-motion'
import {useStore, useMe} from '../../store/useStore'
import {timeAgo, dayGroup} from '../../lib/domain'

const KIND = {order: [ShoppingBag, 'k-order'], donation: [HeartHandshake, 'k-donation'], review: [Star, 'k-review'], system: [Sparkles, 'k-system']}

export default function Notifications() {
  const me = useMe(), all = useStore(s => s.db.notifs), {readNotif, readAll, dismissNotif, clearNotifs} = useStore()
  const [open, setOpen] = useState(false), [tab, setTab] = useState('all'), nav = useNavigate(), box = useRef(null)
  const mine = all.filter(n => n.uid === me.id), un = mine.filter(n => !n.read).length
  const L = tab === 'unread' ? mine.filter(n => !n.read) : mine
  const groups = ['Today', 'Yesterday', 'Earlier'].map(g => [g, L.filter(n => dayGroup(n.ts) === g)]).filter(([, a]) => a.length)

  useEffect(() => {
    if (!open) return
    const out = e => {if (box.current && !box.current.contains(e.target)) setOpen(false)}
    const esc = e => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', out); document.addEventListener('keydown', esc)
    return () => {document.removeEventListener('mousedown', out); document.removeEventListener('keydown', esc)}
  }, [open])

  const go = n => {readNotif(n.id); setOpen(false); if (n.to) nav(n.to)}

  return <div className="notif" ref={box}>
    <button className="icon" aria-label={`Notifications, ${un} unread`} aria-expanded={open} onClick={() => setOpen(!open)}>
      <Bell size={18}/>{un > 0 && <span className="badge">{un > 9 ? '9+' : un}</span>}</button>
    <AnimatePresence>{open && <motion.div className="np" role="dialog" aria-label="Notifications" initial={{opacity: 0, y: -8, scale: .97}} animate={{opacity: 1, y: 0, scale: 1}} exit={{opacity: 0, y: -8, scale: .97}} transition={{duration: .15}}>
      <div className="np-h"><h4>Notifications</h4>{un > 0 && <span className="chip">{un} new</span>}
        <button className="lnk" disabled={!un} onClick={readAll}><CheckCheck size={14}/>Mark all read</button></div>
      <div className="np-tabs" role="tablist">{[['all', 'All', mine.length], ['unread', 'Unread', un]].map(([k, l, c]) =>
        <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}<i>{c}</i></button>)}</div>
      <div className="np-list">
        {!L.length && <div className="np-empty"><span><BellOff size={26}/></span><b>{tab === 'unread' ? 'You are all caught up' : 'No notifications yet'}</b><small>{tab === 'unread' ? 'New activity will show up here.' : 'Orders, donations and reviews will appear here.'}</small></div>}
        {groups.map(([g, items]) => <div key={g}><div className="np-g">{g}</div>
          {items.map(n => {const [I, c] = KIND[n.kind] || KIND.system; return <div key={n.id} className={'ni' + (n.read ? '' : ' un')} role="button" tabIndex={0} onClick={() => go(n)} onKeyDown={e => e.key === 'Enter' && go(n)}>
            <span className={'ni-i ' + c}><I size={18}/></span>
            <div className="grow"><b>{n.title}</b><p>{n.text}</p><small>{timeAgo(n.ts)}</small></div>
            {!n.read && <span className="dot" aria-label="Unread"/>}
            <button className="dis" aria-label="Dismiss notification" onClick={e => {e.stopPropagation(); dismissNotif(n.id)}}><X size={14}/></button></div>})}</div>)}
      </div>
      {!!mine.length && <div className="np-f"><button className="lnk" onClick={clearNotifs}><Trash2 size={14}/>Clear all</button></div>}
    </motion.div>}</AnimatePresence>
  </div>
}
