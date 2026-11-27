import {rid} from '../../lib/domain'
import {find, note, persistMutation} from '../helpers'

export const createReviewsSlice = ({set, get, mut, me, as}) => ({
    addReview: ({kind, refId, rating, text, tags}) => {
      const u = me(), d0 = get().db
      if (!u || !['customer', 'org'].includes(u.role)) return 'Only customers and organizations can leave reviews'
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return 'Choose a star rating'
      if ((text || '').length > 500) return 'Keep the review under 500 characters'
      if (d0.reviews.some(r => r.kind === kind && r.refId === refId && r.fromId === u.id)) return 'You already reviewed this'
      let toBizId, subject
      if (kind === 'order' && u.role === 'customer') {
        const o = find(d0, 'orders', refId), l = o && find(d0, 'listings', o.lid)
        if (!o || o.custId !== u.id || o.status !== 'completed') return 'You can review an order once it is complete'
        toBizId = l.bizId; subject = `Order #${o.id} · ${o.q} × ${l.name}`
      } else if (kind === 'donation' && u.role === 'org') {
        const x = find(d0, 'donations', refId)
        if (!x || x.orgId !== u.id || x.status !== 'collected') return 'You can review a donation once it is collected'
        toBizId = x.bizId; subject = `Donation · ${x.act ?? x.q} ${x.unit} ${x.name}`
      } else return 'Not allowed'
      mut(d => {
        d.reviews.unshift({id: 'R' + rid(), kind, refId, fromId: u.id, from: u.name, fromRole: u.role, toBizId, subject, rating, tags: tags || [], text: (text || '').trim(), ts: Date.now()})
        note(d, toBizId, 'review', `New ${rating}-star review`, `${u.name} reviewed you${text?.trim() ? ': “' + text.trim().slice(0, 80) + (text.trim().length > 80 ? '…' : '') + '”' : '.'}`, '/business/reviews')
      })
      persistMutation(get, '/reviews', 'POST', {kind, refId, rating, tags: tags || [], text: (text || '').trim()})
      return ''
    },

})
