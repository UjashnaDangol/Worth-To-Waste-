import {randomUUID} from 'node:crypto'
import {Listing, Order, Donation, User} from '../models/index.js'
import {asyncHandler, HttpError} from '../utils/errors.js'
import {fail} from '../utils/validate.js'

const id = () => `L${randomUUID().replace(/-/g, '')}`
const allowedFields = ['name', 'desc', 'cat', 'unit', 'qty', 'price', 'orig', 'mfg', 'exp', 'type', 'donate', 'thr']
const categories = ['Bakery', 'Meals', 'Vegetables', 'Fruits', 'Packaged', 'Organic Scraps']
const copyFields = (source, target = {}) => {
  allowedFields.forEach(key => {if (source[key] !== undefined) target[key] = source[key]})
  return target
}

function validateListing(data) {
  fail(typeof data.name === 'string' && data.name.trim().length > 0, 'Product name is required')
  fail(categories.includes(data.cat), 'Choose a valid product category')
  fail(['sale', 'donation'].includes(data.type), 'Choose sale or donation')
  fail(Number.isInteger(Number(data.qty)) && Number(data.qty) >= 1, 'Quantity must be a whole number of at least 1')
  fail(typeof data.exp === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.exp), 'Best-before or use-by date is required')
  fail(data.cat === 'Organic Scraps' || data.mfg, 'Manufacturing date is required')
  fail(!data.mfg || /^\d{4}-\d{2}-\d{2}$/.test(data.mfg), 'Enter a valid manufacturing date')
  fail(!data.mfg || data.mfg <= new Date().toISOString().slice(0, 10), 'Manufacturing date cannot be in the future')
  fail(!data.mfg || data.mfg <= data.exp, 'Manufacturing date must be before the best-before date')
  const compost = data.cat === 'Organic Scraps' || data.exp < new Date().toISOString().slice(0, 10)
  data.dest = compost ? 'compost' : 'human'
  if (compost) data.type = 'donation'
  if (!compost && data.type !== 'donation') {
    fail(Number(data.orig) > 0 && Number(data.price) > 0 && Number(data.price) < Number(data.orig), 'Surplus price must be above 0 and below the original price')
    if (data.donate) fail(Number.isInteger(Number(data.thr)) && Number(data.thr) >= 0 && Number(data.thr) <= Number(data.qty), 'Donation threshold must be between 0 and the quantity')
  }
}

export const listListings = asyncHandler(async (req, res) => {
  const rows = await Listing.find({status: {$ne: 'deleted'}}).sort({createdAt: -1})
  res.json({items: rows})
})

export const createListing = asyncHandler(async (req, res) => {
  const data = copyFields(req.body)
  validateListing(data)
  const user = req.user
  const row = await Listing.create({...data, id: id(), bizId: user.id, biz: user.name, bizAddress: user.profile.address, dist: 0, pick: user.profile.pick || '4 PM – 7 PM', status: 'active'})
  res.status(201).json({item: row})
})

export const updateListing = asyncHandler(async (req, res) => {
  const row = await Listing.findOne({id: req.params.id, bizId: req.user.id, status: {$ne: 'deleted'}})
  if (!row) throw new HttpError(404, 'Listing not found')
  const data = copyFields(req.body, row.toObject())
  const [orders, donations] = await Promise.all([
    Order.find({lid: row.id, status: {$nin: ['cancelled']}}),
    Donation.find({lid: row.id, status: {$nin: ['rejected']}})
  ])
  const minimum = [...orders, ...donations].reduce((sum, item) => sum + Number(item.q || 0), 0)
  fail(Number(data.qty) >= minimum, 'Quantity cannot be below the amount already ordered or donated')
  validateListing(data)
  Object.assign(row, copyFields(req.body), {dest: data.dest, type: data.type})
  await row.save()
  res.json({item: row})
})

export const deleteListing = asyncHandler(async (req, res) => {
  const row = await Listing.findOne({id: req.params.id, bizId: req.user.id})
  if (!row) throw new HttpError(404, 'Listing not found')
  const [order, donation] = await Promise.all([
    Order.exists({lid: row.id, status: {$in: ['reserved', 'confirmed', 'ready', 'out for delivery']}}),
    Donation.exists({lid: row.id, status: {$in: ['offered', 'accepted', 'scheduled']}})
  ])
  fail(!order && !donation, 'Finish or cancel active orders and donations before deleting this listing')
  row.status = 'deleted'
  await row.save()
  res.json({item: row})
})

export const setListingStatus = asyncHandler(async (req, res) => {
  fail(['active', 'paused'].includes(req.body.status), 'Status must be active or paused')
  const row = await Listing.findOneAndUpdate({id: req.params.id, bizId: req.user.id, status: {$ne: 'deleted'}}, {$set: {status: req.body.status}}, {new: true})
  if (!row) throw new HttpError(404, 'Listing not found')
  res.json({item: row})
})

export const toggleFavorite = asyncHandler(async (req, res) => {
  const user = await User.findOne({id: req.user.id})
  const favorites = new Set(user.profile.favs || [])
  favorites.has(req.params.id) ? favorites.delete(req.params.id) : favorites.add(req.params.id)
  user.profile = {...user.profile, favs: [...favorites]}
  await user.save()
  res.json({favorites: user.profile.favs})
})
