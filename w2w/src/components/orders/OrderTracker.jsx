import {motion} from 'framer-motion'
import {Store, Home, Bike} from 'lucide-react'
import Steps from '../ui/Steps'
import {stepsOf, stageLabel} from '../../lib/domain'
export default function OrderTracker({o}) {
  const st = stepsOf(o), mv = o.status === 'out for delivery', p = mv ? o.prog || 0 : o.status === 'completed' ? 100 : 0, dv = o.mode === 'delivery' && o.status !== 'cancelled'
  return <>
    {o.status !== 'cancelled' && <Steps list={st} cur={st.indexOf(o.status)} label={s => stageLabel(s, o)}/>}
    {dv && <div className="route"><Store size={20}/><div className="line"><motion.div className="fill" animate={{width: p + '%'}}/>{mv && <motion.span className="rider" animate={{left: p + '%'}} transition={{ease: 'linear', duration: 2.5}}><Bike size={18}/></motion.span>}</div><Home size={20}/></div>}
    {dv && <small className="mut">Deliver to {o.addr}{o.rider && ` · Rider ${o.rider.n} (${o.rider.ph})`}{mv && ` · ETA ~${Math.ceil((100 - p) / 10 * 2.5)} min (simulated)`}</small>}
  </>
}
