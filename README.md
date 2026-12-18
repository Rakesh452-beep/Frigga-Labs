# Connection Desk

Connection Desk is a full-stack student networking platform that helps students discover peers by skills and availability, send connection requests, and collaborate through messages. It is built as a MERN application (MongoDB, Express.js, React.js, Node.js).

> This project was built as a practical MERN-stack assessment submission, keeping the Connection Desk front-end concept/design direction (dark, modern student networking UI) while implementing a complete functional backend and data layer.

## Problem Statement

Students often struggle to find the right collaborators for projects, hackathons, and learning groups. Connection Desk solves this by letting students create skill-based profiles, mark availability, discover relevant peers, and connect directly.

## Features

- **Authentication**: Register, log in, and persistent session using JWT.
- **Student profiles**: Name, bio, location, skills, interests, and availability status.
- **Discover students**: Search/filter by name/keyword, skill, and availability.
- **Connection requests**: Send, receive, accept, or decline collaboration requests.
- **Messaging**: Send messages within accepted connections.
- **Validation & error handling**: Server-side validation, safe API errors, and user-facing feedback in UI.
- **Responsive UI**: Dark, modern interface that works on desktop and mobile.

## Tech Stack

**Frontend**
- React.js (Vite)
- React Router
- CSS (custom dark UI)

**Backend**
- Node.js
- Express.js
- JWT authentication (`jsonwebtoken`)
- Password hashing (`bcryptjs`)
- Validation & middleware-based error handling

**Database**
- MongoDB
- Mongoose ODM

## Application Architecture

```text
connectdesk/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/     # Reusable UI components (Navbar)
│   │   ├── context/        # Auth context (session/user state)
│   │   ├── lib/            # API helper
│   │   ├── pages/          # Auth, Discover, Profile, Connections pages
│   │   ├── App.jsx         # Routes + protected route guards
│   │   └── index.css       # App styling
│   └── vite.config.js      # Dev server + /api proxy to backend
│
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── controllers/    # Request handlers (auth/users/connections/messages)
│   │   ├── middleware/     # JWT auth + centralized error handler
│   │   ├── models/         # Mongoose schemas (User, Connection, Message)
│   │   ├── routes/         # API route definitions
│   │   ├── utils/          # Async handler / HTTP error utilities
│   │   └── index.js        # App entry point
│   ├── .env.example
│   └── package.json
└── README.md
```

### API Overview

- `POST /api/auth/register` — create account
- `POST /api/auth/login` — log in
- `GET /api/auth/me` — current user (protected)
- `GET /api/users` — discover users (search/skill/availability filters)
- `GET /api/users/me` / `PUT /api/users/me` — view/update own profile
- `POST /api/connections` — send connection request
- `GET /api/connections` — list my connections
- `PUT /api/connections/:id` — accept/reject a request
- `GET /api/messages/:connectionId` — list messages for an accepted connection
- `POST /api/messages/:connectionId` — send a message
- `GET /api/health` — health check

## Setup & Installation

### Prerequisites
- Node.js (v18+ recommended)
- npm
- MongoDB (local MongoDB or MongoDB Atlas)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd connectdesk
```

### 2. Backend setup
```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/connectdesk
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Frontend setup
```bash
cd ../client
npm install
```

(Optional) create `client/.env` if your API is not on the same origin/proxy:
```env
VITE_API_URL=http://localhost:5000/api
```

## Run the Application

Open two terminals.

**Terminal 1 — start backend**
```bash
cd server
npm run dev
```
API runs at: `http://localhost:5000`

**Terminal 2 — start frontend**
```bash
cd client
npm run dev
```
App runs at: `http://localhost:5173`

## How to Test (Manual)

1. Register two different student accounts (use two browsers/incognito).
2. Complete profile skills/availability on both accounts.
3. From one account, search/discover the other student and send a connection request.
4. From the second account, accept the request in the Connections page.
5. Exchange messages in the accepted connection thread.
6. Verify validation: try registering with an existing email, logging in with wrong password, or sending an empty message.

## Screenshots / Demo

Add screenshots or a short demo video/GIF here before submission:

- `docs/screenshots/auth.png` — Login/Register
- `docs/screenshots/discover.png` — Discover students
- `docs/screenshots/profile.png` — Profile editing
- `docs/screenshots/connections.png` — Requests & messaging

> Tip: create a `docs/screenshots/` folder and place images there, then update the links above.

## AI Development Experience (Code0)

**Tool used:** [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)

I used Code0 during development to speed up implementation while manually reviewing, validating, and testing every change.

### 3–5 Development Activities Where I Used Code0

> Replace the examples below with your actual Code0 usage before submission.

1. **API route & controller scaffolding**
   - **How Code0 helped:** Generated an initial draft for Express route/controller structure for auth and user profile endpoints.
   - **What I independently verified:** Checked request/response shapes, added missing validation, confirmed password hashing and JWT flow, and tested endpoints with real requests.
   - **Final outcome:** Working auth/profile APIs with proper validation and error responses.

2. **MongoDB schema design**
   - **How Code0 helped:** Suggested Mongoose schema fields/indexes for `User` and `Connection` models.
   - **What I independently verified:** Adjusted field constraints, added unique connection index to prevent duplicates, and tested duplicate/invalid input cases.
   - **Final outcome:** Reliable schemas with validation and duplicate-request protection.

3. **Frontend state & API integration**
   - **How Code0 helped:** Assisted with React state flow for login/session handling and fetching protected resources.
   - **What I independently verified:** Verified token storage/restore, protected-route behavior, and error/loading states in the UI.
   - **Final outcome:** Stable auth flow and protected pages connected to backend APIs.

4. **Debugging & refactoring**
   - **How Code0 helped:** Helped identify a bug in request-status handling and suggested a cleaner error-handling pattern.
   - **What I independently verified:** Reproduced the bug manually, applied the fix, and re-tested the full connect/accept/message workflow.
   - **Final outcome:** Fixed workflow bug and centralized API error handling.

5. **README/documentation drafting** (optional)
   - **How Code0 helped:** Produced a README outline.
   - **What I independently verified:** Rewrote sections to match the actual project structure, commands, and tested setup steps.
   - **Final outcome:** Accurate run/setup documentation.

## Known Limitations

- Messages are fetched via API refresh (no real-time WebSocket updates).
- No file/image upload for profile avatars (initials avatar used).
- No automated end-to-end test suite included; manual workflow testing is documented.
- Production deployment config (separate hosting for client/server) is not included in this repo.

## Future Improvements

- Real-time messaging (Socket.IO)
- Profile avatars and richer profile fields
- Pagination/infinite scroll for discovery
- Unit/integration tests (Jest/Supertest/React Testing Library)
- Deployment (Vercel for client, Render/Railway for server, MongoDB Atlas)

## License

This project was created for an assessment/submission purpose.
