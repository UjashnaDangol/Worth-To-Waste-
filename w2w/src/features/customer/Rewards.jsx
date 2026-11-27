import {Award, TrendingUp, Wallet, Leaf, Store} from 'lucide-react'
import {useStore, useMe} from '../../store/useStore'
import {sum} from '../../lib/domain'
import Page from '../../components/ui/Page'
import {Stat} from '../../components/ui/Card'
export default function Rewards() {
  const me = useMe(), db = useStore(s => s.db), done = db.orders.filter(o => o.custId === me.id && o.status === 'completed'), pts = done.length * 50
  const saved = sum(done, o => {const l = db.listings.find(x => x.id === o.lid); return (l.orig - l.price) * o.q})
  return <Page title="Rewards & Impact"><div className="grid"><Stat icon={Award} label="Points" value={pts}/><Stat icon={TrendingUp} label={done.length >= 4 ? 'Level: Eco Hero' : 'Level: Food Saver'} value={done.length}/><Stat icon={Wallet} label="Money saved" prefix="NPR " value={saved}/><Stat icon={Leaf} label="Items rescued" value={sum(done, o => o.q)}/><Stat icon={Store} label="Businesses supported" value={new Set(done.map(o => db.listings.find(x => x.id === o.lid).bizId)).size}/></div></Page>
}
