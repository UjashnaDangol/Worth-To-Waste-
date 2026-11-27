import {rid, otp, sellable, FEE, NEXT, RIDER, LIVE} from '../../lib/domain'
import {find, note, persistMutation} from '../helpers'

export const createOrdersSlice = ({set, get, mut, me, as}) => ({
    reserve: (l, q, pay, mode, addr) => {
      const u = as('customer'); if (!u) return 'Sign in as a customer to order'
      const d0 = get().db, cur = find(d0, 'listings', l.id), m = cur ? sellable(d0, cur) : 0
      if (!Number.isInteger(q) || q < 1) return 'Quantity must be at least 1'
      if (q > m) return m ? 'Only ' + m + ' left' : 'This item is no longer available'
      if (mode === 'delivery' && !addr.trim()) return 'Enter a delivery address'
      const id = 'W2W' + (101 + d0.orders.length), dv = mode === 'delivery'
      mut(d => {
        d.orders.push({id, lid: cur.id, custId: u.id, cust: u.name, q, total: q * cur.price, fee: dv ? FEE : 0, mode, addr: addr.trim(), pay, status: 'reserved', code: otp(), ts: Date.now()})
        note(d, cur.bizId, 'order', 'New order ' + id, `${u.name} ordered ${q} × ${cur.name}`, '/business/orders')
      })
      persistMutation(get, '/orders', 'POST', {lid: cur.id, q, pay, mode, addr})
      return ''
    },
    step: id => {
      const u = as('business'), d0 = get().db, o = find(d0, 'orders', id), l = o && find(d0, 'listings', o.lid)
      if (!l || l.bizId !== u?.id) return
      const nx = o.mode === 'delivery' && o.status === 'ready' ? 'out for delivery' : NEXT[o.status]
      if (!nx) return
      mut(d => {
        const x = find(d, 'orders', id); x.status = nx
        if (nx === 'out for delivery') {x.prog = 0; x.rider = RIDER}
        note(d, x.custId, 'order', `Order ${id} is ${nx}`, nx === 'ready' ? (x.mode === 'delivery' ? 'Your order is packed and waiting for the rider.' : 'Your order is ready for pickup. Show your code.') : nx === 'out for delivery' ? `${RIDER.n} is on the way.` : 'The business confirmed your order.', '/customer/orders')
      })
      persistMutation(get, `/orders/${encodeURIComponent(id)}`, 'PATCH', {action: 'advance'})
    },
    verify: (id, c) => {
      const u = as('business'), d0 = get().db, o = find(d0, 'orders', id), l = o && find(d0, 'listings', o.lid)
      if (!l || l.bizId !== u?.id) return 'Order not found'
      if (!['ready', 'out for delivery'].includes(o.status)) return 'This order is not ready for handover'
      if (o.code !== c.trim()) return 'Wrong code'
      mut(d => {const x = find(d, 'orders', id); x.status = 'completed'; x.doneAt = Date.now(); note(d, x.custId, 'order', `Order ${id} complete`, 'Thanks for rescuing food! You earned 50 points. Tell us how it went.', '/customer/orders')})
      persistMutation(get, `/orders/${encodeURIComponent(id)}`, 'PATCH', {action: 'verify', code: c.trim()})
      return ''
    },
    cancel: id => {
      const u = as('customer'), o = u && find(get().db, 'orders', id)
      if (!o || o.custId !== u.id || !['reserved', 'confirmed'].includes(o.status)) return
      mut(d => {const x = find(d, 'orders', id); x.status = 'cancelled'; note(d, find(d, 'listings', x.lid).bizId, 'order', `Order ${id} cancelled`, `${u.name} cancelled the reservation.`, '/business/orders')})
      persistMutation(get, `/orders/${encodeURIComponent(id)}`, 'PATCH', {action: 'cancel'})
    },

})
