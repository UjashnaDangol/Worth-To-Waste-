import {DISPATCH_STEP} from '../../lib/domain'
import {find, note, persistMutation} from '../helpers'

/* Dispatch tracking.
   Orders: the business marks them ready and sends a rider (see orders slice).
   Donations: once the collection is scheduled the business packs it and dispatches it, and the
   organization follows the same live progress a customer sees for a delivery. */
export const createDispatchSlice = ({get, mut, as}) => ({
  /* delivery simulation: moves riders and donation dispatches forward */
  tick: () => mut(d => {
    d.orders.forEach(o => {if (o.status === 'out for delivery' && (o.prog || 0) < 100) o.prog = Math.min(100, (o.prog || 0) + 10)})
    d.donations.forEach(x => {
      if (x.status !== 'scheduled' || x.dispatch !== 'dispatched' || (x.prog || 0) >= 100) return
      x.prog = Math.min(100, (x.prog || 0) + 10)
      if (x.prog === 100) note(d, x.orgId, 'donation', 'Donation has arrived', `${x.name} from ${x.biz} has arrived. Verify the handover code to collect it.`, '/org/collections')
    })
  }),

  /* business: scheduled -> packed -> dispatched */
  advanceDonation: id => {
    const u = as('business'), x = u && find(get().db, 'donations', id)
    if (!x || x.bizId !== u.id || x.status !== 'scheduled' || x.verified) return 'This donation cannot be dispatched right now'
    const nx = DISPATCH_STEP[x.dispatch || 'scheduled']
    if (!nx) return 'Already dispatched'
    mut(d => {
      const y = find(d, 'donations', id); y.dispatch = nx
      if (nx === 'dispatched') y.prog = 0
      note(d, y.orgId, 'donation', nx === 'packed' ? 'Donation packed' : 'Donation dispatched', nx === 'packed' ? `${y.biz} packed ${y.name} and will dispatch it soon.` : `${y.biz} dispatched ${y.name}. Track it in Collections.`, '/org/collections')
    })
    persistMutation(get, `/donations/${encodeURIComponent(id)}`, 'PATCH', {action: 'dispatch'})
    return ''
  }
})
