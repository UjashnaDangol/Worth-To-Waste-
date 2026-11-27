import {AnimatePresence} from 'framer-motion'
import toast from 'react-hot-toast'
import {BadgeCheck, Recycle} from 'lucide-react'
import {useStore, useMe} from '../../store/useStore'
import Page from '../../components/ui/Page'
import Button from '../../components/ui/Button'
import Stars from '../../components/ui/Stars'
import {Card, Pill, Empty} from '../../components/ui/Card'
import DonationTracker from '../../components/orders/DonationTracker'
import ProfileLink from '../profile/ProfileLink'
import {Package, Truck} from 'lucide-react'
import {donLabel, donStage} from '../../lib/domain'
export default function Donations() {
  const me = useMe(), {db, resolve, advanceDonation} = useStore(), ds = db.donations.filter(d => d.bizId === me.id).reverse()
  return <Page title="Donations">{!ds.length && <Empty text="No donations yet. Offer one from My Listings."/>}
    <AnimatePresence>{ds.map(d => {const rv = db.reviews.find(r => r.kind === 'donation' && r.refId === d.id)
      return <Card key={d.id}><div className="row"><b>{d.name}</b><span>{d.q} {d.unit}</span>{d.dest === 'compost' && <Pill><Recycle size={11}/> compost</Pill>}<Pill c={d.status === 'rejected' || d.status === 'discrepancy' ? 'r' : ''}>{donLabel(donStage(d))}</Pill></div>
        {d.org && <small className="mut">Organization: <ProfileLink id={d.orgId}>{d.org}</ProfileLink></small>}
        {d.status !== 'rejected' && <DonationTracker x={d}/>}
        {d.status === 'scheduled' && d.collectionMode !== 'pickup' && !d.verified && (!d.dispatch || d.dispatch === 'packed') && <Button icon={d.dispatch ? Truck : Package} onClick={() => {const e = advanceDonation(d.id); e ? toast.error(e) : toast.success(d.dispatch ? 'Dispatched to the organization' : 'Marked as packed')}}>{d.dispatch ? 'Dispatch to organization' : 'Mark packed'}</Button>}
        {d.status === 'scheduled' && <p>Slot {d.slot} · {d.collectionMode === 'delivery' ? 'Business delivery' : 'Organization pickup'}{d.collectionAddress ? ` · ${d.collectionAddress}` : ''}<br/>Handover code <span className="code">{d.code}</span><br/>{d.verified ? <Pill><BadgeCheck size={12}/> verified by organization</Pill> : <small className="mut">Share this code only when the organization arrives for collection.</small>}</p>}
        {d.status === 'offered' && !!d.rejections?.length && <small className="mut">Declined by {d.rejections.map(r => `${r.org} (${r.reason})`).join('; ')}. Still open to other organizations.</small>}
        {d.status === 'rejected' && <p style={{color: 'var(--rd)'}}>Declined: {d.rejections.map(r => `${r.org} (${r.reason})`).join('; ')}</p>}
        {d.status === 'discrepancy' && <p>Organization recorded {d.act} of {d.q}. <Button variant="ghost" onClick={() => {resolve(d.id); toast.success('Recorded quantity accepted')}}>Accept recorded quantity</Button></p>}
        {d.status === 'collected' && (rv ? <div className="rv"><div className="row"><b>Review from {rv.from}</b><Stars value={rv.rating} size={15}/></div>{rv.text && <p>{rv.text}</p>}</div> : <small className="mut">Waiting for the organization's review</small>)}</Card>})}</AnimatePresence></Page>
}
