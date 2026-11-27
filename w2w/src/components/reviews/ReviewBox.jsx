import {useState} from 'react'
import toast from 'react-hot-toast'
import {Send} from 'lucide-react'
import {useStore, useMe} from '../../store/useStore'
import {fmtDateTime} from '../../lib/domain'
import Stars from '../ui/Stars'
import Button from '../ui/Button'

const TAGS = {
  order: ['Fresh food', 'Good value', 'Easy pickup', 'Well packaged', 'On time', 'Friendly staff'],
  donation: ['Well packaged', 'Accurate quantity', 'On time', 'Easy handover', 'Friendly staff', 'Clean and safe']
}

/* Rating + feedback for a completed order (customer) or collected donation (organization).
   Shows the submitted review once it exists. One review per person per transaction. */
export default function ReviewBox({kind, refId, bizName}) {
  const me = useMe(), reviews = useStore(s => s.db.reviews), addReview = useStore(s => s.addReview)
  const mine = reviews.find(r => r.kind === kind && r.refId === refId && r.fromId === me?.id)
  const [rating, setRating] = useState(0), [text, setText] = useState(''), [tags, setTags] = useState([]), [err, setErr] = useState('')
  if (mine) return <div className="rv"><div className="row"><b>Your review</b><Stars value={mine.rating} size={15}/><small className="mut">{fmtDateTime(mine.ts)}</small></div>
    {!!mine.tags.length && <div className="row" style={{marginTop:6}}>{mine.tags.map(t => <span key={t} className="tag on">{t}</span>)}</div>}{mine.text && <p>{mine.text}</p>}</div>
  const submit = () => {
    const e = addReview({kind, refId, rating, text, tags})
    if (e) {setErr(e); toast.error(e)} else toast.success('Thanks for your feedback')
  }
  return <div className="rv"><b>How was your experience with {bizName}?</b>
    <div style={{margin:'6px 0'}}><Stars value={rating} onChange={v => {setRating(v); setErr('')}}/></div>
    <div className="row" style={{marginBottom:8}}>{TAGS[kind].map(t => <button type="button" key={t} className={'tag' + (tags.includes(t) ? ' on' : '')} aria-pressed={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter(x => x !== t) : [...tags, t])}>{t}</button>)}</div>
    <textarea maxLength={500} placeholder="Share feedback (optional)" value={text} onChange={e => setText(e.target.value)} aria-label="Feedback"/>
    <div className="row" style={{justifyContent:'space-between',marginTop:6}}><small className="mut">{text.length}/500</small><Button icon={Send} disabled={!rating} onClick={submit}>Submit review</Button></div>
    {err && <small className="err" role="alert">{err}</small>}</div>
}
