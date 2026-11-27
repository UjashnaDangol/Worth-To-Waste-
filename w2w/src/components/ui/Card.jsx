import {useEffect,useRef} from 'react';import {motion,animate} from 'framer-motion'
export const Card=({children,hover,className='',...p})=><motion.div layout initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.96}} whileHover={hover?{y:-3}:undefined} className={'card '+className} {...p}>{children}</motion.div>
export const Pill=({c='',children})=><span className={'pill '+c}>{children}</span>
export const Empty=({text})=><Card><span className="mut">{text}</span></Card>
export function CountUp({to,prefix=''}){const r=useRef(null);useEffect(()=>{const c=animate(+r.current.dataset.v||0,to,{duration:.8,onUpdate:v=>{r.current.textContent=prefix+Math.round(v).toLocaleString();r.current.dataset.v=v}});return()=>c.stop()},[to,prefix]);return <span ref={r}>{prefix}0</span>}
export const Stat=({icon:I,label,value,prefix,onClick})=><Card hover className="stat" onClick={onClick}>{I&&<I className="sico" size={20}/>}<span className="mut">{label}</span><b>{typeof value==='string'?value:<CountUp to={value} prefix={prefix}/>}</b></Card>
