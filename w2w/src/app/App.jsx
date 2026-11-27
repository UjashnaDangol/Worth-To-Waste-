import {Routes, Route, Navigate} from 'react-router-dom'
import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useMe, useStore} from '../store/useStore'
import {NAV} from './routes'
import AppShell from '../components/layout/AppShell'
import AuthPage from '../features/auth/AuthPage'
export default function App() {
  const me = useMe()
  const resumeSession = useStore(s => s.resumeSession)
  useEffect(() => {resumeSession().catch(e => toast.error(e.message))}, [resumeSession])
  return <Routes>
    <Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/>
    <Route element={<AppShell/>}>{Object.entries(NAV).map(([r, items]) => <Route key={r} path={r}><Route index element={<Navigate to={items[0].path} replace/>}/>{items.map(({path, el: El}) => <Route key={path} path={path} element={<El/>}/>)}</Route>)}</Route>
    <Route path="*" element={<Navigate to={me ? '/' + me.role : '/login'} replace/>}/>
  </Routes>
}
