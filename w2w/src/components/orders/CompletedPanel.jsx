import {motion} from 'framer-motion'
import {fmtDateTime} from '../../lib/domain'
/* Shown once an order is delivered or picked up */
export default function CompletedPanel({o, name, customerView = true}) {
  const dv = o.mode === 'delivery'
  return <motion.div className="done" initial={{opacity: 0, scale: .96}} animate={{opacity: 1, scale: 1}}>
    <div className="done-ico"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{pathLength: 0}} animate={{pathLength: 1}} transition={{duration: .5, delay: .15}}/></svg></div>
    <div className="grow"><b>{dv ? 'Delivered' : 'Picked up'}. Order complete</b>
      <div className="mut" style={{fontSize:12}}>{o.doneAt ? fmtDateTime(o.doneAt) : ''}{dv && o.addr ? ' · ' + o.addr : ''}</div>
      <dl><div><dt>Item</dt><dd>{o.q} × {name}</dd></div><div><dt>{customerView ? 'You paid' : 'Customer paid'}</dt><dd>NPR {o.total + o.fee}</dd></div><div><dt>Payment</dt><dd>{o.pay}</dd></div>{customerView && <div><dt>Points earned</dt><dd>+50</dd></div>}</dl></div>
  </motion.div>
}
