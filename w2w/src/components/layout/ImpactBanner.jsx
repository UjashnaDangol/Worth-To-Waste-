import {useStore} from '../../store/useStore'
import {sum} from '../../lib/domain'
import {CountUp} from '../ui/Card'
export default function ImpactBanner() {
  const d = useStore(s => s.db), u = sum(d.orders.filter(o => o.status === 'completed'), o => o.q) + sum(d.donations.filter(x => x.status === 'collected'), x => x.act)
  return <div className="banner"><div className="grow"><b>One platform · three stakeholders</b>A greener Nepal</div>
    {[['Food saved (units)', u], ['Live deliveries', d.orders.filter(o => o.status === 'out for delivery').length + d.donations.filter(x => x.status === 'scheduled' && x.dispatch === 'dispatched').length]].map(([k, v]) => <div className="k" key={k}><b><CountUp to={v}/></b>{k}</div>)}</div>
}
