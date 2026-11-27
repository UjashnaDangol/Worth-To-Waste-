# Waste2Worth
Surplus-food platform linking Businesses, Customers and Organizations (food banks, animal shelters, compost facilities).
Stack: Vite, React 18, React Router 6, Zustand (persisted), Framer Motion, Lucide icons, Recharts, react-hot-toast.

    npm install
    npm --prefix backend install
    Copy-Item backend\.env.example backend\.env
    npm run dev:api
    npm run dev

Set `MONGODB_URI` and a long random `JWT_SECRET` in `backend/.env` before starting the API.
The frontend reads `VITE_API_URL` from the root `.env` (see `.env.example`); it defaults to
`http://localhost:5000/api`. The API refuses to start until MongoDB is configured.

## Accounts
Create an account at `/register` as a Customer, a Food business or an Organization (Food Bank, Animal Shelter or Compost Facility).
Sign in at `/login`. The role comes from the account, so there is no role switcher. Passwords are bcrypt-hashed by the API;
authenticated requests use expiring JWTs. Application data is stored in MongoDB.

## Rules worth knowing
- Organic scraps and food past its date are routed to **compost facilities only**; they cannot be sold or given to food banks.
- One quantity pool per listing, so stock is never sold and donated twice. Listings need a manufacturing date.
- Order flow: reserved, confirmed, ready, (out for delivery), completed. A customer can review a business after an order completes; an organization can review after a collection completes.
- Donation handover is two steps: the organization verifies the business's 4-digit code (3 attempts, then a new code is needed), then confirms the quantity.
- Customers earn 50 points per completed order (no coupons).

- Phone numbers are exactly 10 digits (registration and profile edit); optional PAN numbers contain exactly 9 digits.
- Every listing has an expandable "About business" panel and a full business profile. Names of businesses, customers and organizations open a profile pop-up anywhere they appear; everyone also has a **My Profile** page. Customer phone numbers are only shown to a business with a live order from that customer.
- Donations are tracked like orders: offered, accepted, scheduled, packed, dispatched, collected. The business packs and dispatches a scheduled donation; the organization watches the live progress and then verifies the handover code.

Organizations can schedule either collection at the business (pickup) or business delivery. The API provides authenticated
CRUD/workflow endpoints for profiles, listings, orders, donations, reviews, favorites and notifications; role and ownership
checks run on the server. Routes and middleware live under `backend/src/`.

Structure: `app/` routes + root, `store/` (`useStore.js` composes `slices/` accounts, notifications, listings, orders, dispatch, reviews, donations, profile; shared `helpers.js`), `lib/` domain rules, profile helpers and API client, `components/ui|layout|orders|reviews` shared UI,
`features/auth|business|customer|org|profile` role modules, and `backend/src/` for the Express/Mongoose API.
