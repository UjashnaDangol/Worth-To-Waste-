import {motion} from 'framer-motion'
export default function Button({variant='primary',icon:I,children,...p}){return <motion.button whileHover={{y:-1}} whileTap={{scale:.96}} className={`btn ${variant}`} {...p}>{I&&<I size={16}/>}{children}</motion.button>}
