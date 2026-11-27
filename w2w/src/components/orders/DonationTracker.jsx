import {motion} from 'framer-motion'
import {Store, Building2, Truck} from 'lucide-react'
import Steps from '../ui/Steps'
import {DON_FLOW, donStage, donLabel} from '../../lib/domain'

/* Same idea as OrderTracker, for donations: offered, accepted, scheduled, packed, dispatched, collected.
   Both the business and the organization see this, so each can follow the other's progress. */
export default function DonationTracker({x}) {
  const stage = donStage(x), cur = DON_FLOW.indexOf(stage), moving = x.collectionMode !== 'pickup' && stage === 'dispatched' && x.status === 'scheduled'
  const showRoute = ['packed', 'dispatched', 'collected'].includes(stage)
  const p = stage === 'collected' ? 100 : stage === 'dispatched' ? x.prog || 0 : 0
  return <>
    <Steps list={DON_FLOW} cur={cur} label={donLabel}/>
    {showRoute && x.collectionMode !== 'pickup' && <div className="route"><Store size={20}/><div className="line"><motion.div className="fill" animate={{width: p + '%'}}/>{moving && p < 100 && <motion.span className="rider" animate={{left: p + '%'}} transition={{ease: 'linear', duration: 2.5}}><Truck size={18}/></motion.span>}</div><Building2 size={20}/></div>}
    {moving && <small className="mut">{p < 100 ? `${x.biz} dispatched this donation · ETA ~${Math.ceil((100 - p) / 10 * 2.5)} min (simulated)` : 'Arrived. The organization verifies the handover code to collect.'}</small>}
    {stage === 'packed' && <small className="mut">Packed by {x.biz}. Waiting to be dispatched.</small>}
    {stage === 'scheduled' && x.collectionMode === 'pickup' && <small className="mut">The organization will collect this donation during the scheduled slot.</small>}
  </>
}
