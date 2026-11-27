import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import toast from 'react-hot-toast'
import {Eye, EyeOff} from 'lucide-react'
import {useStore} from '../../store/useStore'
import {validateSignup, strength} from '../../lib/auth'
import {ORG_TYPES, ORG_INFO} from '../../lib/domain'
import {ROLES} from '../../app/routes'
import Button from '../../components/ui/Button'
import {Field} from '../../components/ui/Field'
import NumInput from '../../components/ui/NumInput'

const blank = {role: 'customer', name: '', email: '', phone: '', password: '', confirm: '', address: '', bizName: '', regNo: '', orgName: '', orgType: 'Food Bank', desc: ''}
const LEVEL = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']

export default function SignUp({goLogin}) {
  const register = useStore(s => s.register), users = useStore(s => s.users), nav = useNavigate()
  const [f, setF] = useState(blank), [touched, setTouched] = useState({}), [sub, setSub] = useState(false), [show, setShow] = useState(false), [busy, setBusy] = useState(false), [srv, setSrv] = useState({})
  const errs = {...validateSignup(f, users), ...srv}, set = (k, v) => {setF({...f, [k]: v}); setSrv({})}
  const shown = k => (sub || touched[k]) && errs[k]
  const I = (k, label, p = {}) => <Field label={label} error={shown(k)} hint={p.hint}><input {...p} hint={undefined} value={f[k]} aria-invalid={!!shown(k)} onBlur={() => setTouched({...touched, [k]: true})} onChange={e => set(k, e.target.value)}/></Field>
  const s = strength(f.password)
  const submit = async e => {
    e.preventDefault(); setSub(true)
    if (Object.keys(validateSignup(f, users)).length) return toast.error('Please fix the highlighted fields')
    setBusy(true); const r = await register(f); setBusy(false)
    if (r.errors) {setSrv(r.errors); toast.error('Please fix the highlighted fields')}
    else if (r.error) toast.error(r.error)
    else {toast.success('Account created. Welcome!'); nav('/' + r.role)}
  }
  return <form onSubmit={submit} noValidate>
    <p className="lbl">I am joining as</p>
    <div className="roles">{ROLES.map(([k, l, Ic]) => <button type="button" key={k} className={f.role === k ? 'on' : ''} aria-pressed={f.role === k} onClick={() => set('role', k)}><Ic size={20}/>{l}</button>)}</div>
    <small className="mut">{ROLES.find(r => r[0] === f.role)[3]}</small>

    {f.role === 'business' && I('bizName', 'Business name *', {placeholder: 'e.g. Himalayan Bakery', maxLength: 60})}
    {f.role === 'org' && <>
      {I('orgName', 'Organization name *', {maxLength: 60})}
      <div className="field"><span className="fl">Organization type *</span><div className="typecards" role="group" aria-label="Organization type">{ORG_TYPES.map(t => <button type="button" key={t} className={f.orgType === t ? 'on' : ''} aria-pressed={f.orgType === t} onClick={() => set('orgType', t)}><b>{t}</b><small>{ORG_INFO[t]}</small></button>)}</div></div></>}
    {I('name', f.role === 'customer' ? 'Full name *' : 'Contact person *', {autoComplete: 'name', maxLength: 60})}
    <div className="two2">{I('email', 'Email *', {type: 'email', autoComplete: 'email'})}<Field label="Phone (10 digits) *" error={shown('phone')}><NumInput code maxLength={10} autoComplete="tel" placeholder="98XXXXXXXX" value={f.phone} aria-invalid={!!shown('phone')} onBlur={() => setTouched({...touched, phone: true})} onChange={v => set('phone', v)}/></Field></div>
    {I('address', f.role === 'customer' ? 'Your area / address *' : 'Address *', {autoComplete: 'street-address', maxLength: 120})}
    {f.role !== 'customer' && <Field label="PAN number (optional, 9 digits)" error={shown('regNo')}><input inputMode="numeric" pattern="[0-9]{9}" maxLength={18} value={f.regNo} aria-invalid={!!shown('regNo')} onBlur={() => setTouched({...touched, regNo: true})} onChange={e => set('regNo', e.target.value.replace(/\D/g, '').slice(0, 9))}/></Field>}
    {f.role === 'org' && I('desc', 'About the organization (optional)', {maxLength: 160})}
    <Field label="Password *" id="pw-new" error={shown('password')}><div className="pw"><input id="pw-new" type={show ? 'text' : 'password'} autoComplete="new-password" value={f.password} aria-invalid={!!shown('password')} onBlur={() => setTouched({...touched, password: true})} onChange={e => set('password', e.target.value)}/><button type="button" className="eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div></Field>
    {f.password && <div className="meter" aria-live="polite"><div>{[1, 2, 3, 4].map(i => <i key={i} className={i <= s ? 'on l' + s : ''}/>)}</div><small>{LEVEL[s]}</small></div>}
    {I('confirm', 'Confirm password *', {type: show ? 'text' : 'password', autoComplete: 'new-password'})}
    <small className="mut">8+ characters with a letter and a number.</small>
    <div><Button type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</Button></div>
    <p><small className="mut">Already registered? <button type="button" className="lnk" onClick={goLogin}>Sign in</button></small></p>
  </form>
}
