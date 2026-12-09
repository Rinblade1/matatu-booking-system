# API contract the frontend expects

Base: `${NEXT_PUBLIC_API_URL}/api/v1`. Auth is an httpOnly session cookie (`credentials: "include"`); enable CORS with credentials.
Errors: non-2xx with JSON `{ "message": "human readable", "details": {...} }`. The UI shows `message` directly.
All money is integer KES. Shapes live in `src/types/index.ts`. **Backend team: please confirm or amend these.**

| Area | Endpoint | Notes |
|---|---|---|
| Auth | `POST /auth/login`, `/auth/register`, `/auth/logout`, `GET /auth/me` | login returns `{user}`; user has `role` and `saccoId` |
| Catalog | `GET /locations`, `/destinations/popular`, `/saccos/featured`, `/testimonials`, `/policies/:slug` | all `{items}` except policies |
| Search | `GET /trips/search?origin&destination&date&passengers` | `{items: Trip[]}`, fare already includes platform fee |
| Trip | `GET /trips/:id` | `{trip}` incl. `vehicle.layout` (rows, cols, cells) |
| Seats | `GET /trips/:id/seats` | `{seats:[{label,status,heldByMe}]}` |
| Holds | `POST /trips/:id/holds {seats}`, `GET/DELETE /holds/:id` | 409 if a seat was taken; hold has `expiresAt` |
| Booking | `POST /bookings {holdId, passengerName, passengerPhone, passengerEmail?}` | returns `{booking}` |
| Payment | `POST /payments/mpesa {bookingId, phone}`, `GET /payments/:id` | status: pending/confirmed/failed/expired/cancelled; `ticketReference` when confirmed |
| Ticket | `GET /tickets/:ref`, `GET /tickets/:ref/pdf` | `qrPayload` is what the conductor scan sends back |
| Staff | `GET /staff/trips`, `/staff/manifest`, `POST /boardings/verify {ticketNumber}` | verify returns `{passengerName, seat, status}` |
| Passenger | `GET /dashboard/passenger`, `/me/bookings?scope=`, `/me/tickets`, `/me/payments`, `/me/notifications`, `PATCH /me/profile` | |
| SACCO | `GET /dashboard/sacco`, `/sacco/{vehicles,drivers,conductors,routes,trips,bookings,fares,revenue,manifests,notifications,profile}` | scoped server-side to the caller's SACCO |
| Admin | `GET /dashboard/admin`, `/admin/{saccos,users,pricing,commissions,reports/finance,transactions,logs,support,settings}` | |

Dashboard payload: `{stats:[{key,label,value,format?}], series?:[{label,value}], seriesLabel?}`.
List payload: `{items: [...]}` — column keys are set in `src/lib/resources.ts`; rename them there to match real field names.

WebSocket: `${NEXT_PUBLIC_WS_URL}/trips/:id/seats` pushes `{"type":"seat_update","seats":[SeatState...]}`. Polling every 15 s is the fallback.
