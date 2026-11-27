import {rid, otp, avail, routeOf, matchOrg} from '../../lib/domain'
import {find, note, persistMutation} from '../helpers'

export const createDonationsSlice = ({set, get, mut, me, as}) => ({
    offer: (l, q, dl) => {
      const u = as('business'), d0 = get().db, cur = find(d0, 'listings', l.id)
      if (!cur || cur.bizId !== u?.id || cur.status === 'deleted') return 'You can only donate your own listings'
      const m = avail(d0, cur)
      if (!Number.isInteger(q) || q < 1) return 'Enter a quantity of at least 1'
      if (q > m) return 'Only ' + m + ' available to donate'
      const dest = routeOf(cur), src = cur.cat === 'Organic Scraps' ? 'organic' : dest === 'compost' ? 'expired' : 'fresh'
      const x = {id: 'D' + rid(), lid: cur.id, name: cur.name, cat: cur.cat, unit: cur.unit, biz: cur.biz, bizId: cur.bizId, q, q0: q, dl, status: 'offered', dest, src, rejections: []}
      mut(d => {
        d.donations.push(x)
        get().users.filter(o => matchOrg(o, x)).forEach(o => note(d, o.id, 'donation', 'New donation offer', `${q} ${cur.unit} ${cur.name} from ${cur.biz}${dest === 'compost' ? ' (for composting)' : ''}`, '/org/feed'))
      })
      persistMutation(get, '/donations', 'POST', {lid: cur.id, q, dl})
      return ''
    },
    accept: (id, q) => {
      const u = as('org'), x = u && find(get().db, 'donations', id), p = u?.profile
      if (!x || x.status !== 'offered' || !matchOrg(u, x)) return 'This offer is no longer available'
      const mx = Math.min(x.q, p.max)
      if (!Number.isInteger(q) || q < p.min || q > mx) return `Quantity must be ${p.min} to ${mx}`
      mut(d => {const y = find(d, 'donations', id); y.q = q; y.status = 'accepted'; y.orgId = u.id; y.org = u.name; note(d, y.bizId, 'donation', 'Donation accepted', `${u.name} accepted ${q} ${y.unit} of ${y.name}`, '/business/donations')})
      persistMutation(get, `/donations/${encodeURIComponent(id)}`, 'PATCH', {action: 'accept', q})
      return ''
    },
    reject: (id, r) => {
      const u = as('org'), x = u && find(get().db, 'donations', id)
      if (!x || x.status !== 'offered') return 'This offer is no longer available'
      if (!r.trim()) return 'Add a reason'
      mut(d => {
        const y = find(d, 'donations', id); y.rejections.push({orgId: u.id, org: u.name, reason: r.trim()})
        const left = get().users.some(o => matchOrg(o, y) && !y.rejections.some(z => z.orgId === o.id))
        if (!left) y.status = 'rejected'
        note(d, y.bizId, 'donation', 'Donation declined', `${u.name} declined ${y.name}: ${r.trim()}`, '/business/donations')
      })
      persistMutation(get, `/donations/${encodeURIComponent(id)}`, 'PATCH', {action: 'reject', reason: r.trim()})
      return ''
    },
    schedule: (id, slot, collectionMode = 'pickup') => {
      const u = as('org'), x = u && find(get().db, 'donations', id)
      if (!x || x.orgId !== u.id || x.status !== 'accepted') return
      const code = otp()
      mut(d => {const y = find(d, 'donations', id); Object.assign(y, {status: 'scheduled', slot, collectionMode, code, tries: 0, locked: false, verified: false}); note(d, y.bizId, 'donation', 'Collection scheduled', `${y.name} will be collected ${slot}. Handover code ${code}`, '/business/donations')})
      persistMutation(get, `/donations/${encodeURIComponent(id)}`, 'PATCH', {action: 'schedule', slot, collectionMode})
    },
    reissueCode: id => {
      const u = as('org'), x = u && find(get().db, 'donations', id)
      if (!x || x.orgId !== u.id || x.status !== 'scheduled' || x.verified) return
      const code = otp()
      mut(d => {const y = find(d, 'donations', id); Object.assign(y, {code, tries: 0, locked: false}); note(d, y.bizId, 'donation', 'New handover code', `${y.org} requested a new code for ${y.name}: ${code}`, '/business/donations')})
      persistMutation(get, `/donations/${encodeURIComponent(id)}`, 'PATCH', {action: 'reissue'})
    },
    /* step 1 of a handover: the organization proves it is at the door with the business's 4-digit code */
    verifyCode: (id, code) => {
      const u = as('org'), x = u && find(get().db, 'donations', id), c = (code || '').trim()
      if (!x || x.orgId !== u.id || x.status !== 'scheduled') return 'This collection is not ready for verification'
      if (x.locked) return 'Too many wrong attempts. Request a new code.'
      if (!/^\d{4}$/.test(c)) return 'Enter the 4-digit code'
      if (x.code !== c) {
        const t = (x.tries || 0) + 1
        mut(d => {const y = find(d, 'donations', id); y.tries = t; if (t >= 3) y.locked = true})
        persistMutation(get, `/donations/${encodeURIComponent(id)}`, 'PATCH', {action: 'verify', code: c})
        return t >= 3 ? 'Too many wrong attempts. Request a new code.' : `Wrong code. ${3 - t} attempt${3 - t === 1 ? '' : 's'} left`
      }
      mut(d => {const y = find(d, 'donations', id); y.verified = true; y.verifiedAt = Date.now(); y.tries = 0; note(d, y.bizId, 'donation', 'Handover code verified', `${y.org} verified the code for ${y.name}.`, '/business/donations')})
      persistMutation(get, `/donations/${encodeURIComponent(id)}`, 'PATCH', {action: 'verify', code: c})
      return ''
    },
    /* step 2: confirm the quantity actually collected (only after the code is verified) */
    collect: (id, act) => {
      const u = as('org'), x = u && find(get().db, 'donations', id)
      if (!x || x.orgId !== u.id || x.status !== 'scheduled') return 'This collection is not active'
      if (!x.verified) return 'Verify the handover code first'
      if (!Number.isInteger(act) || act < 0 || act > x.q) return `Enter a quantity between 0 and ${x.q}`
      mut(d => {const y = find(d, 'donations', id); y.act = act; y.status = act === y.q ? 'collected' : 'discrepancy'; y.doneAt = Date.now(); note(d, y.bizId, 'donation', act === y.q ? 'Donation collected' : 'Quantity discrepancy', act === y.q ? `${y.name} was collected.` : `${y.org} recorded ${act} of ${y.q} ${y.unit} for ${y.name}.`, '/business/donations')})
      persistMutation(get, `/donations/${encodeURIComponent(id)}`, 'PATCH', {action: 'collect', actual: act})
      return ''
    },
    resolve: id => {
      const u = as('business'), x = u && find(get().db, 'donations', id)
      if (!x || x.bizId !== u.id || x.status !== 'discrepancy') return
      mut(d => {const y = find(d, 'donations', id); y.status = 'collected'; note(d, y.orgId, 'donation', 'Recorded quantity accepted', `${u.name} accepted ${y.act} ${y.unit} of ${y.name}. You can leave feedback now.`, '/org/collections')})
      persistMutation(get, `/donations/${encodeURIComponent(id)}`, 'PATCH', {action: 'resolve'})
    },

})
