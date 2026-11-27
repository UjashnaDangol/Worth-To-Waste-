import {Router} from 'express'
import {authenticate, authorize} from '../middleware/auth.js'
import {asyncHandler, HttpError} from '../utils/errors.js'
import {User} from '../models/index.js'
import {register, login, me, bootstrap} from '../controllers/authController.js'
import {updateProfile, getPublicProfile} from '../controllers/profileController.js'
import {listListings, createListing, updateListing, deleteListing, setListingStatus, toggleFavorite} from '../controllers/listingController.js'
import {listOrders, createOrder, updateOrder} from '../controllers/orderController.js'
import {listDonations, createDonation, updateDonation} from '../controllers/donationController.js'
import {listReviews, createReview, updateReview, deleteReview} from '../controllers/reviewController.js'
import {listNotifications, updateNotification, clearNotifications} from '../controllers/notificationController.js'

const router = Router()
const protectedRouter = Router()

router.post('/auth/register', register)
router.post('/auth/login', login)
protectedRouter.use(authenticate)

protectedRouter.get('/auth/me', me)
protectedRouter.get('/bootstrap', bootstrap)
protectedRouter.patch('/profile', updateProfile)
protectedRouter.get('/profiles/:id', getPublicProfile)
protectedRouter.get('/users', asyncHandler(async (req, res) => {
  const users = await User.find()
  res.json({items: users.map(user => ({
    id: user.id, role: user.role, name: user.name, contact: user.contact,
    ...(user.role === 'customer' ? {} : {phone: user.phone}),
    createdAt: user.createdAt, profile: user.profile
  }))})
}))

protectedRouter.get('/listings', listListings)
protectedRouter.post('/listings', authorize('business'), createListing)
protectedRouter.patch('/listings/:id', authorize('business'), updateListing)
protectedRouter.delete('/listings/:id', authorize('business'), deleteListing)
protectedRouter.patch('/listings/:id/status', authorize('business'), setListingStatus)
protectedRouter.put('/favorites/:id', authorize('customer'), toggleFavorite)

protectedRouter.get('/orders', authorize('customer', 'business'), listOrders)
protectedRouter.post('/orders', authorize('customer'), createOrder)
protectedRouter.patch('/orders/:id', authorize('customer', 'business'), updateOrder)

protectedRouter.get('/donations', authorize('business', 'org'), listDonations)
protectedRouter.post('/donations', authorize('business'), createDonation)
protectedRouter.patch('/donations/:id', authorize('business', 'org'), updateDonation)

protectedRouter.get('/reviews', listReviews)
protectedRouter.post('/reviews', authorize('customer', 'org'), createReview)
protectedRouter.patch('/reviews/:id', authorize('customer', 'org'), updateReview)
protectedRouter.delete('/reviews/:id', deleteReview)

protectedRouter.get('/notifications', listNotifications)
protectedRouter.patch('/notifications/all', updateNotification)
protectedRouter.patch('/notifications/:id', updateNotification)
protectedRouter.delete('/notifications', clearNotifications)

router.use(protectedRouter)
router.use((req, res, next) => next(new HttpError(404, `API route not found: ${req.method} ${req.originalUrl}`)))
export default router
