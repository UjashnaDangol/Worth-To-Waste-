import mongoose from 'mongoose'

const {Schema, model} = mongoose
const options = {timestamps: true, strict: false, minimize: false}

const userSchema = new Schema({
  id: {type: String, required: true, unique: true},
  role: {type: String, enum: ['customer', 'business', 'org'], required: true},
  name: {type: String, required: true, trim: true},
  contact: {type: String, required: true, trim: true},
  email: {type: String, required: true, unique: true, lowercase: true, trim: true},
  phone: {type: String, required: true, unique: true},
  passwordHash: {type: String, required: true, select: false},
  profile: {type: Schema.Types.Mixed, default: {}}
}, options)

const entity = (name, fields = {}) => model(name, new Schema({
  id: {type: String, required: true, unique: true},
  ...fields
}, options))

export const User = model('User', userSchema)
export const Listing = entity('Listing', {bizId: {type: String, required: true, index: true}, status: {type: String, default: 'active'}})
export const Order = entity('Order', {custId: {type: String, required: true, index: true}, lid: {type: String, required: true, index: true}})
export const Donation = entity('Donation', {bizId: {type: String, required: true, index: true}, orgId: {type: String, index: true}, lid: {type: String, required: true, index: true}})
export const Review = entity('Review', {fromId: {type: String, required: true, index: true}, toBizId: {type: String, required: true, index: true}})
export const Notification = entity('Notification', {uid: {type: String, required: true, index: true}, read: {type: Boolean, default: false}})
