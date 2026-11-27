import {rid, avail, committed, donated, listingErrors, assess, distOf, LIVE} from '../../lib/domain'
import {find, OPEN_DON, persistMutation} from '../helpers'

export const createListingsSlice = ({set, get, mut, me, as}) => ({
    addListing: f => {
      const u = as('business'); if (!u) return 'Only businesses can create listings'
      const a = assess(f), errs = [...a.why, ...listingErrors(f)]
      if (errs.length || !['Approved', 'Compost route'].includes(a.st)) return errs[0] || 'This listing cannot be published yet'
      const compost = a.route === 'compost'
      mut(d => {d.listings.unshift({...f, name: f.name.trim(), type: compost ? 'donation' : f.type, dest: a.route, id: 'L' + rid(), status: 'active', biz: u.name, bizId: u.id, dist: distOf(u.id), pick: u.profile.pick || '4 PM – 7 PM'})})
      persistMutation(get, '/listings', 'POST', {...f, type: compost ? 'donation' : f.type, dest: a.route})
      return ''
    },
    editListing: (id, f) => {
      const u = as('business'), l = u && find(get().db, 'listings', id)
      if (!l || l.bizId !== u.id || l.status === 'deleted') return 'You can only edit your own listings'
      const a = assess(f), min = committed(get().db, l) + donated(get().db, l)
      const hasOrders = get().db.orders.some(o => o.lid === id && o.status !== 'cancelled')
      const errs = [...a.why, ...listingErrors(f, {min, hasOrders, wasType: l.type})]
      if (errs.length || !['Approved', 'Compost route'].includes(a.st)) return errs[0] || 'These changes cannot be saved yet'
      const compost = a.route === 'compost'
      mut(d => {Object.assign(find(d, 'listings', id), {...f, name: f.name.trim(), type: compost ? 'donation' : f.type, dest: a.route})})
      persistMutation(get, `/listings/${encodeURIComponent(id)}`, 'PATCH', {...f, type: compost ? 'donation' : f.type, dest: a.route})
      return ''
    },
    deleteListing: id => {
      const u = as('business'), d0 = get().db, l = u && find(d0, 'listings', id)
      if (!l || l.bizId !== u.id) return 'You can only delete your own listings'
      if (d0.orders.some(o => o.lid === id && LIVE.includes(o.status))) return 'This listing has orders in progress. Finish or cancel them first.'
      if (d0.donations.some(x => x.lid === id && OPEN_DON.includes(x.status))) return 'This listing has an open donation. Finish it first.'
      mut(d => {find(d, 'listings', id).status = 'deleted'})
      persistMutation(get, `/listings/${encodeURIComponent(id)}`, 'DELETE')
      return ''
    },
    setStatus: (id, st) => {
      const u = as('business'), l = u && find(get().db, 'listings', id)
      if (!l || l.bizId !== u.id || !['active', 'paused'].includes(st) || l.status === 'deleted') return
      mut(d => {find(d, 'listings', id).status = st})
      persistMutation(get, `/listings/${encodeURIComponent(id)}/status`, 'PATCH', {status: st})
    },
    fav: id => {const u = as('customer'); if (u) {mut(d => {const a = d.favs[u.id] ||= [], i = a.indexOf(id); i < 0 ? a.push(id) : a.splice(i, 1)}); persistMutation(get, `/favorites/${encodeURIComponent(id)}`, 'PUT')}},

})
