import {AnimatePresence} from 'framer-motion'
import toast from 'react-hot-toast'
import {XCircle} from 'lucide-react'
import {useStore, useMe} from '../../store/useStore'
import {LIVE} from '../../lib/domain'
import Page from '../../components/ui/Page'
import Button from '../../components/ui/Button'
import {Card, Pill, Empty} from '../../components/ui/Card'
import OrderTracker from '../../components/orders/OrderTracker'
import CompletedPanel from '../../components/orders/CompletedPanel'
import ReviewBox from '../../components/reviews/ReviewBox'
import ProfileLink from '../profile/ProfileLink'

export default function Orders() {
  const me = useMe(), {db, cancel} = useStore(), os = db.orders.filter(o => o.custId === me.id).reverse()
  return <Page title="My Orders">{!os.length && <Empty text="No orders yet. Explore food to reserve."/>}<AnimatePresence>{os.map(o => {
    const l = db.listings.find(x => x.id === o.lid), dv = o.mode === 'delivery', done = o.status === 'completed'
    return <Card key={o.id}><div className="row"><b>#{o.id}</b><span>{o.q} × {l.name}</span><span>NPR {o.total + o.fee}</span><Pill c={o.status === 'cancelled' ? 'r' : ''}>{o.status === 'completed' ? (dv ? 'delivered' : 'picked up') : o.status}</Pill></div>
      <small className="mut"><ProfileLink id={l.bizId}>{l.biz}</ProfileLink> · {dv ? 'delivery (fee NPR ' + o.fee + ')' : 'pickup ' + l.pick} · {o.pay}</small>
      <OrderTracker o={o}/>
      {LIVE.includes(o.status) && <p>{dv ? 'Give this code to the rider' : 'Show this pickup code'}<br/><span className="code">{o.code}</span></p>}
      {['reserved', 'confirmed'].includes(o.status) && <Button variant="danger" icon={XCircle} onClick={() => {cancel(o.id); toast.success('Reservation cancelled')}}>Cancel reservation</Button>}
      {done && <><CompletedPanel o={o} name={l.name}/><ReviewBox kind="order" refId={o.id} bizName={l.biz}/></>}</Card>})}</AnimatePresence></Page>
}
