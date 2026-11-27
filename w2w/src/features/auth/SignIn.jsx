import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import toast from 'react-hot-toast'
import {Eye, EyeOff} from 'lucide-react'
import {useStore} from '../../store/useStore'
import {EMAIL} from '../../lib/auth'
import Button from '../../components/ui/Button'
import {Field} from '../../components/ui/Field'

export default function SignIn({goRegister}) {
  const login = useStore(s => s.login), nav = useNavigate()
  const [em, setEm] = useState(''), [pw, setPw] = useState(''), [show, setShow] = useState(false), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [fails, setFails] = useState(0), [lock, setLock] = useState(0)
  const submit = async e => {
    e.preventDefault()
    if (Date.now() < lock) return setErr('Too many attempts. Try again in a few seconds.')
    if (!EMAIL.test(em.trim()) || !pw) return setErr('Enter your email and password')
    setBusy(true); setErr('')
    const r = await login(em, pw)
    setBusy(false)
    if (r.ok) {toast.success('Signed in'); nav('/' + r.role)}
    else {
      const n = fails + 1; setFails(n)
      if (n >= 5) {setLock(Date.now() + 30000); setFails(0); setErr('Too many failed attempts. Wait 30 seconds.')} else setErr(r.error)
    }
  }
  return <form onSubmit={submit} noValidate>
    <Field label="Email"><input type="email" autoComplete="email" value={em} onChange={e => setEm(e.target.value)}/></Field>
    <Field label="Password" id="pw-in"><div className="pw"><input id="pw-in" type={show ? 'text' : 'password'} autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)}/><button type="button" className="eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div></Field>
    {err && <p className="err" role="alert" style={{textAlign: 'left'}}>{err}</p>}
    <Button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
    <p><small className="mut">New here? <button type="button" className="lnk" onClick={goRegister}>Create an account</button></small></p>
  </form>
}
