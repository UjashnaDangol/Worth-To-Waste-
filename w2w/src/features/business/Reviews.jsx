import {useState} from 'react'
import {useStore, useMe} from '../../store/useStore'
import {bizRating, fmtDateTime} from '../../lib/domain'
import Page from '../../components/ui/Page'
import Button from '../../components/ui/Button'
import Stars from '../../components/ui/Stars'
import {Card, Pill, Empty} from '../../components/ui/Card'
import ProfileLink from '../profile/ProfileLink'

export default function Reviews() {
  const me = useMe(), db = useStore(s => s.db), [fl, setFl] = useState('all')
  const all = db.reviews.filter(r => r.toBizId === me.id), {avg, n} = bizRating(db, me.id), L = all.filter(r => fl === 'all' || r.fromRole === fl)
  return <Page title="Reviews & Feedback">
    <Card><div className="row" style={{gap: 24}}><div><b style={{fontSize: 34, color: 'var(--g)'}}>{n ? avg.toFixed(1) : '–'}</b><div><Stars value={avg} size={16}/></div><small className="mut">{n} review{n === 1 ? '' : 's'}</small></div>
      <div className="grow" style={{minWidth: 200}}>{[5, 4, 3, 2, 1].map(s => {const c = all.filter(r => r.rating === s).length; return <div key={s} className="bar"><span>{s}★</span><div><i style={{width: n ? c / n * 100 + '%' : 0}}/></div><span>{c}</span></div>})}</div></div></Card>
    <div className="row" style={{marginBottom: 12}}>{[['all', 'All'], ['customer', 'Customers'], ['org', 'Organizations']].map(([k, l]) => <Button key={k} variant={fl === k ? 'primary' : 'ghost'} onClick={() => setFl(k)}>{l}</Button>)}</div>
    {!L.length && <Empty text="No reviews here yet. Customers and organizations can review you after a completed order or collection."/>}
    {L.map(r => <Card key={r.id}><div className="row"><b><ProfileLink id={r.fromId}>{r.from}</ProfileLink></b><Pill>{r.fromRole === 'org' ? 'Organization' : 'Customer'}</Pill><Stars value={r.rating} size={15}/><small className="mut">{fmtDateTime(r.ts)}</small></div>
      <small className="mut">{r.subject}</small>{!!r.tags.length && <div className="row" style={{marginTop: 6}}>{r.tags.map(t => <span key={t} className="tag on">{t}</span>)}</div>}{r.text && <p>{r.text}</p>}</Card>)}</Page>
}
