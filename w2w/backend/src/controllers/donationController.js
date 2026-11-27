import {randomInt, randomUUID} from 'node:crypto'
import {Donation, Listing, User, Order} from '../models/index.js'
import {asyncHandler, HttpError} from '../utils/errors.js'
import {fail} from '../utils/validate.js'
import {notify} from '../utils/notifications.js'

const id = () => `D${randomUUID().replace(/-/g, '')}`
const code = () => String(randomInt(1000, 10000))

function matches(org, donation) {
  const profile = org?.profile || {}
  if (org?.role !== 'org' || !profile.cats?.includes(donation.cat)) return false
  if (donation.dest === 'compost') return profile.type === 'Compost Facility'
  if (profile.type === 'Compost Facility') return true
  if (donation.src !== 'fresh' || profile.type === 'Animal Shelter' && !['Fruits', 'Vegetables'].includes(donation.cat)) return false
  return true
}

export const listDonations = asyncHandler(async (req, res) => {
  const query = req.user.role === 'business'
    ? {bizId: req.user.id}
    : {$or: [{orgId: req.user.id}, {status: 'offered'}]}
  const items = await Donation.find(query).sort({createdAt: -1})
  const result = req.user.role === 'org' ? items.filter(x => x.orgId === req.user.id || matches(req.user, x)) : items
  res.json({items: result})
})

export const createDonation = asyncHandler(async (req, res) => {
  const listing = await Listing.findOne({id: req.body.lid, bizId: req.user.id, status: {$ne: 'deleted'}})
  if (!listing) throw new HttpError(404, 'You can only donate your own listings')
  const q = Number(req.body.q)
  fail(Number.isInteger(q) && q >= 1, 'Enter a quantity of at least 1')
  const [orders, donations] = await Promise.all([
    Order.find({lid: listing.id, status: {$nin: ['cancelled']}}),
    Donation.find({lid: listing.id, status: {$nin: ['rejected']}})
  ])
  const available = Number(listing.qty) - [...orders, ...donations].reduce((sum, item) => sum + Number(item.q || 0), 0)
  fail(q <= available, `Only ${Math.max(available, 0)} available to donate`)
  const dest = listing.cat === 'Organic Scraps' || listing.exp < new Date().toISOString().slice(0, 10) ? 'compost' : 'human'
  const src = listing.cat === 'Organic Scraps' ? 'organic' : dest === 'compost' ? 'expired' : 'fresh'
  const row = await Donation.create({
    id: id(), lid: listing.id, name: listing.name, cat: listing.cat, unit: listing.unit,
    biz: req.user.name, bizId: req.user.id, bizAddress: req.user.profile.address,
    q, q0: q, dl: req.body.dl || 'Today, 6 PM',
    status: 'offered', dest, src, rejections: []
  })
  const orgs = await User.find({role: 'org'})
  await Promise.all(orgs.filter(org => matches(org, row)).map(org =>
    notify(org.id, 'donation', 'New donation offer', `${q} ${listing.unit} ${listing.name} from ${req.user.name}`, '/org/feed')))
  res.status(201).json({item: row})
})

export const updateDonation = asyncHandler(async (req, res) => {
  const row = await Donation.findOne({id: req.params.id})
  if (!row) throw new HttpError(404, 'Donation not found')
  const action = req.body.action
  if (action === 'accept' || action === 'reject') {
    fail(req.user.role === 'org' && row.status === 'offered' && matches(req.user, row), 'This offer is no longer available')
    if (action === 'accept') {
      const q = Number(req.body.q), min = Number(req.user.profile.min || 1), max = Math.min(row.q, Number(req.user.profile.max || 200))
      fail(Number.isInteger(q) && q >= min && q <= max, `Quantity must be ${min} to ${max}`)
      row.q = q
      row.status = 'accepted'
      row.orgId = req.user.id
      row.org = req.user.name
      await notify(row.bizId, 'donation', 'Donation accepted', `${req.user.name} accepted ${q} ${row.unit} of ${row.name}`, '/business/donations')
    } else {
      const reason = String(req.body.reason || '').trim()
      fail(reason.length > 0, 'Add a reason')
      row.rejections = [...(row.rejections || []), {orgId: req.user.id, org: req.user.name, reason}]
      const orgs = await User.find({role: 'org'})
      if (!orgs.some(org => matches(org, row) && !row.rejections.some(r => r.orgId === org.id))) row.status = 'rejected'
      await notify(row.bizId, 'donation', 'Donation declined', `${req.user.name} declined ${row.name}: ${reason}`, '/business/donations')
    }
  } else if (action === 'schedule' || action === 'reissue' || action === 'verify' || action === 'collect') {
    fail(req.user.role === 'org' && row.orgId === req.user.id, 'You can only manage your own collection')
    if (action === 'schedule') {
      fail(row.status === 'accepted', 'This donation cannot be scheduled')
      const collectionMode = req.body.collectionMode
      fail(['delivery', 'pickup'].includes(collectionMode), 'Choose pickup or delivery')
      row.status = 'scheduled'
      row.slot = String(req.body.slot || '').trim()
      fail(row.slot.length > 0, 'Choose a collection time')
      row.collectionMode = collectionMode
      row.collectionAddress = collectionMode === 'pickup' ? row.bizAddress : req.user.profile.address
      row.code = code()
      row.tries = 0
      row.locked = false
      row.verified = false
      await notify(row.bizId, 'donation', 'Collection scheduled', `${row.name} will be collected ${row.slot}.`, '/business/donations')
    } else if (action === 'reissue') {
      fail(row.status === 'scheduled' && !row.verified, 'A new code cannot be issued now')
      row.code = code()
      row.tries = 0
      row.locked = false
      await notify(row.bizId, 'donation', 'New handover code', `${row.org} requested a new code for ${row.name}: ${row.code}`, '/business/donations')
    } else if (action === 'verify') {
      fail(row.status === 'scheduled', 'This collection is not ready for verification')
      fail(!row.locked, 'Too many wrong attempts. Request a new code.')
      const given = String(req.body.code || '').trim()
      fail(/^\d{4}$/.test(given), 'Enter the 4-digit code')
      if (row.code !== given) {
        row.tries = (row.tries || 0) + 1
        if (row.tries >= 3) row.locked = true
        await row.save()
        throw new HttpError(400, row.locked ? 'Too many wrong attempts. Request a new code.' : `Wrong code. ${3 - row.tries} attempts left`)
      }
      row.verified = true
      row.verifiedAt = Date.now()
      row.tries = 0
      await notify(row.bizId, 'donation', 'Handover code verified', `${row.org} verified the code for ${row.name}.`, '/business/donations')
    } else {
      fail(row.status === 'scheduled' && row.verified, 'Verify the handover code first')
      const actual = Number(req.body.actual)
      fail(Number.isInteger(actual) && actual >= 0 && actual <= row.q, `Enter a quantity between 0 and ${row.q}`)
      row.act = actual
      row.status = actual === row.q ? 'collected' : 'discrepancy'
      row.doneAt = Date.now()
      await notify(row.bizId, 'donation', actual === row.q ? 'Donation collected' : 'Quantity discrepancy', `${row.org} recorded ${actual} of ${row.q} ${row.unit} for ${row.name}.`, '/business/donations')
    }
  } else if (action === 'dispatch') {
    fail(req.user.role === 'business' && row.bizId === req.user.id, 'You can only manage your own donations')
    fail(row.status === 'scheduled' && row.collectionMode === 'delivery' && !row.verified, 'This donation cannot be dispatched')
    const next = {scheduled: 'packed', packed: 'dispatched'}
    const dispatch = next[row.dispatch || 'scheduled']
    fail(dispatch, 'Already dispatched')
    row.dispatch = dispatch
    if (dispatch === 'dispatched') row.prog = 0
    await notify(row.orgId, 'donation', dispatch === 'packed' ? 'Donation packed' : 'Donation dispatched', `${row.biz} ${dispatch} ${row.name}.`, '/org/collections')
  } else if (action === 'resolve') {
    fail(req.user.role === 'business' && row.bizId === req.user.id && row.status === 'discrepancy', 'This discrepancy cannot be resolved')
    row.status = 'collected'
    await notify(row.orgId, 'donation', 'Recorded quantity accepted', `${row.biz} accepted ${row.act} ${row.unit} of ${row.name}.`, '/org/collections')
  } else if (action === 'delete') {
    fail(req.user.role === 'business' && row.bizId === req.user.id && ['offered', 'rejected'].includes(row.status), 'This donation can no longer be deleted')
    await row.deleteOne()
    return res.json({deleted: true})
  } else throw new HttpError(400, 'Unknown donation action')
  await row.save()
  res.json({item: row})
})
