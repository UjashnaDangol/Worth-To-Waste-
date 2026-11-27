import {useState} from 'react'
import toast from 'react-hot-toast'
import {Minus, Plus, Store, Bike, MapPin, BadgeCheck, Star} from 'lucide-react'
import {useStore} from '../../store/useStore'
import {CAT_ICON, sellable, off, FEE, bizRating} from '../../lib/domain'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import {Pill} from '../../components/ui/Card'
import ProfileLink from '../profile/ProfileLink'
export default function ProductModal({l, onClose}) {
  const {db, reserve} = useStore(), [q, setQ] = useState(1), [pay, setPay] = useState('eSewa'), [mode, setMode] = useState('pickup'), [addr, setAddr] = useState('')
  if (!l) return <Modal open={false}/>
  const I = CAT_ICON[l.cat], m = sellable(db, l), rt = bizRating(db, l.bizId)
  return <Modal open onClose={onClose}><div className="thumb"><I size={44}/></div><h3>{l.name}</h3><p className="mut row"><BadgeCheck size={14}/><ProfileLink id={l.bizId}>{l.biz}</ProfileLink> · <MapPin size={14}/>{l.dist} km{rt.n > 0 && <> · <Star size={13} fill="#b7791f" color="#b7791f"/>{rt.avg.toFixed(1)} ({rt.n})</>}</p>
    <p><b>NPR {l.price}</b> <s className="mut">NPR {l.orig}</s> <Pill>{off(l)}% OFF</Pill></p><p>{m} {l.unit} left · Pickup today {l.pick}</p><p>Allergens: {l.allergens || 'none declared'}. Preferences cannot guarantee freedom from cross-contact.</p><p>{l.mfg && `Manufactured ${l.mfg} · `}Best before {l.exp} · {l.store}</p>
    <div className="row"><Button variant="ghost" aria-label="Decrease quantity" onClick={() => setQ(Math.max(1, q - 1))}><Minus size={14}/></Button><b>{q}</b><Button variant="ghost" aria-label="Increase quantity" onClick={() => setQ(Math.min(m, q + 1))}><Plus size={14}/></Button><select style={{width: 'auto'}} aria-label="Payment method" value={pay} onChange={e => setPay(e.target.value)}>{['eSewa', 'Khalti', 'Fonepay', 'Cash at pickup'].map(x => <option key={x}>{x}</option>)}</select></div>
    <div className="row" style={{margin: '8px 0'}}><Button variant={mode === 'pickup' ? 'primary' : 'ghost'} icon={Store} onClick={() => setMode('pickup')}>Pickup</Button><Button variant={mode === 'delivery' ? 'primary' : 'ghost'} icon={Bike} onClick={() => setMode('delivery')}>Delivery +NPR {FEE}</Button></div>
    {mode === 'delivery' && <input placeholder="Delivery address *" aria-label="Delivery address" value={addr} onChange={e => setAddr(e.target.value)}/>}
    <Button disabled={m < 1} onClick={() => {const e = reserve(l, q, pay, mode, addr); if (e) toast.error(e); else {toast.success('Reserved. Track it in My Orders'); onClose()}}}>Reserve · NPR {q * l.price + (mode === 'delivery' ? FEE : 0)}</Button></Modal>
}
