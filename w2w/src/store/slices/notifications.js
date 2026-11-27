import {find, persistMutation} from '../helpers'

export const createNotificationsSlice = ({set, get, mut, me, as}) => ({
    readNotif: id => {mut(d => {const n = find(d, 'notifs', id); if (n && n.uid === get().session) n.read = true}); persistMutation(get, `/notifications/${encodeURIComponent(id)}`, 'PATCH', {action: 'read'})},
    readAll: () => {mut(d => d.notifs.forEach(n => {if (n.uid === get().session) n.read = true})); persistMutation(get, '/notifications/all', 'PATCH', {})},
    dismissNotif: id => {mut(d => {d.notifs = d.notifs.filter(n => !(n.id === id && n.uid === get().session))}); persistMutation(get, `/notifications/${encodeURIComponent(id)}`, 'PATCH', {action: 'dismiss'})},
    clearNotifs: () => {mut(d => {d.notifs = d.notifs.filter(n => n.uid !== get().session)}); persistMutation(get, '/notifications', 'DELETE')},

})
