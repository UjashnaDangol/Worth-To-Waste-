import {useState} from 'react'
import {useNavigate, Navigate, Link} from 'react-router-dom'
import {AnimatePresence, motion, useReducedMotion} from 'framer-motion'
import {Leaf} from 'lucide-react'
import {useMe} from '../../store/useStore'
import SignIn from './SignIn'
import SignUp from './SignUp'

export default function AuthPage({mode: initial}) {
  const me = useMe(), nav = useNavigate(), [mode, setMode] = useState(initial)
  const reduceMotion = useReducedMotion()
  if (me) return <Navigate to={'/' + me.role} replace/>
  const pick = m => {setMode(m); nav('/' + (m === 'login' ? 'login' : 'register'), {replace: true})}
  return <div className="auth"><motion.div className={'card authcard' + (mode === 'register' ? ' wide' : '')} layout={!reduceMotion} transition={{layout: {type: 'spring', stiffness: 260, damping: 28, mass: .85}}} initial={reduceMotion ? false : {opacity: 0, y: 24, scale: .98}} animate={{opacity: 1, y: 0, scale: 1}}>
    <div className="logo"><Leaf size={28}/></div><h1>Waste2Worth</h1><p className="mut">Reduce Waste. Create Value.</p>
    <div className="tabs2" role="tablist">{[['login', 'Sign in'], ['register', 'Create account']].map(([k, l]) => <button key={k} role="tab" aria-selected={mode === k} className={mode === k ? 'on' : ''} onClick={() => pick(k)}>{mode === k && <motion.span className="tab-active" layoutId="auth-tab-active" transition={reduceMotion ? {duration: 0} : {type: 'spring', stiffness: 420, damping: 34}}/>}<span>{l}</span></button>)}</div>
    <AnimatePresence mode="wait" initial={false}><motion.div key={mode} initial={reduceMotion ? false : {opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} exit={reduceMotion ? {opacity: 1} : {opacity: 0, y: -8}} transition={reduceMotion ? {duration: 0} : {duration: .18, ease: 'easeOut'}}>{mode === 'login' ? <SignIn goRegister={() => pick('register')}/> : <SignUp goLogin={() => pick('login')}/>}</motion.div></AnimatePresence>
  </motion.div></div>
}
