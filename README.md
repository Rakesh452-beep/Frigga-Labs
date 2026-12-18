# Connection Desk (Frigga Labs)

Connection Desk is a full-stack MERN student networking platform that helps students discover the right collaborators for projects, hackathons, and learning groups. Students can create skill-based profiles, find peers by skills/availability, send connection requests, chat after connecting, and receive automated email updates.

## Live Deployment (Recruiter Links)

- **Frontend / Live Website:** https://frigga-labs.onrender.com
- **Backend / API:** https://connection-desk.onrender.com
- **Backend Health Check:** https://connection-desk.onrender.com/api/health

> Open the **Frontend / Live Website** link to use the application. The backend link is the API service.

> Built with a modern dark UI and a practical product flow: **Discover -> Connect -> Collaborate**.

**Code0 Documentation (Submission Requirement):** See [CODE0_DEVELOPMENT_ACTIVITIES.md](./CODE0_DEVELOPMENT_ACTIVITIES.md) for the 3-5 Code0 development activities (how Code0 helped, what was independently verified, and final outcome).

![Connection Desk - Discover](./screenshots/02-discover.png)

## Project Description

Finding the right teammate is often harder than building the project. Connection Desk solves this by giving students a focused place to:

- showcase their skills, interests, and availability,
- discover relevant peers quickly,
- send/accept collaboration requests,
- message accepted connections,
- and get email confirmations for important actions (OTP verification and connection success).

This project was developed as a MERN-stack application with a responsive frontend, secure backend APIs, MongoDB data models, and real SMTP email integration.

## Features & Functionality

### 1. Authentication & Security
- **User registration & login** with JWT-based authentication.
- **Password hashing** using `bcryptjs`.
- **Protected routes/APIs** using auth middleware.
- **Persistent sessions** (token-based) on the frontend.
- **Email OTP verification** during sign-up (6-digit OTP, expiry-based verification).
- **Resend OTP** support.
- **Demo login flow** for quick testing.

### 2. Student Profiles
- Create and update profile details:
  - Name, bio, location
  - Skills
  - Interests
  - Availability status (`Available`, `Not Available`, `Open to Collaborate`)
- Profile data is used for discovery and collaboration matching.

### 3. Discover & Smart Connection Flow
- Discover students with search/filter support (name/keyword/skill/availability).
- Student cards show bio, skills, interests, and availability.
- **Connection status-aware actions** on Discover page:
  - `Connect` (new request)
  - `Pending` (request already sent)
  - `Respond` (incoming request)
  - `Connected` (already connected)
- Prevents duplicate/confusing connect actions by reflecting real connection state.

### 4. Connection Requests & Collaboration
- Send connection requests with a note.
- View **incoming**, **sent**, and **accepted** connections.
- Accept or decline incoming requests.
- Only accepted connections can message each other.

### 5. Real-Time-Style Notifications (UI)
- **Notification badge/count** on the `Connections` nav item for incoming pending requests.
- Notification count refreshes automatically (polling) and after connection actions.
- Helps users quickly notice new collaboration requests.

### 6. Messaging
- One-to-one messaging between accepted connections.
- Message history per connection.
- Clean chat-style UI in the Connections page.

### 7. Email Integration (SMTP / Nodemailer)
- **OTP verification emails** are sent during registration/resend OTP.
- **Automated connection emails** are sent to **both users** when a connection request is accepted.
- Email sending is handled through Nodemailer SMTP configuration (`server/.env`).
- Email failures are handled safely (core app flow continues, errors logged).

### 8. Reliable Backend & UX
- Centralized error handling middleware.
- Request validation and meaningful API error responses.
- MongoDB connection with fallback handling for local demo scenarios.
- Responsive, modern dark UI.

## Technologies Used

### Frontend
- **React.js** (Vite)
- **React Router**
- **CSS** (custom responsive dark UI)
- **Fetch API** (API client wrapper)

### Backend
- **Node.js**
- **Express.js**
- **MongoDB + Mongoose**
- **JWT (`jsonwebtoken`)** for authentication
- **bcryptjs** for password hashing
- **Nodemailer** for SMTP email delivery (OTP + connection notifications)
- **dotenv, cors, morgan**

### Database
- **MongoDB Atlas** (cloud) / Local MongoDB (supported)

### Tools
- **Git & GitHub**
- **Code0** (AI coding assistant used during development)

## Application Architecture

```text
connectdesk/
├── client/                         # React frontend (Vite)
│   ├── src/
│   │   ├── components/             # Reusable UI (Navbar)
│   │   ├── context/                # Auth context (session + notifications)
│   │   ├── lib/                    # API helper
│   │   ├── pages/                  # Auth, Discover, Connections, Profile
│   │   ├── App.jsx                 # Routes + route guards
│   │   ├── main.jsx                # App entry
│   │   └── index.css               # Styling
│   └── vite.config.js              # Dev server + /api proxy
│
├── server/                         # Express backend
│   ├── src/
│   │   ├── config/                 # MongoDB connection
│   │   ├── controllers/            # Auth, users, connections, messages logic
│   │   ├── middleware/             # JWT auth + error handling
│   │   ├── models/                 # Mongoose schemas (User, Connection, Message)
│   │   ├── routes/                 # REST API routes
│   │   ├── utils/                  # mailer, async/error helpers
│   │   └── index.js                # Server entry point
│   ├── .env.example
│   └── package.json
│
├── screenshots/                    # README screenshots
└── README.md
```

### API Overview (Main Endpoints)
- `POST /api/auth/register` - Register user and send OTP
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/resend-otp` - Resend OTP
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Current authenticated user
- `GET /api/users` - Discover users (filters/search)
- `GET /api/users/me` / `PUT /api/users/me` - Profile view/update
- `POST /api/connections` - Send connection request
- `GET /api/connections` - List my connections (supports status filter)
- `PUT /api/connections/:id` - Accept/reject connection request (triggers connection emails on accept)
- `GET /api/messages/:connectionId` - Get messages
- `POST /api/messages/:connectionId` - Send message
- `GET /api/health` - Health check

## Setup and Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm**
- **MongoDB** (local MongoDB or MongoDB Atlas)
- (Optional but recommended) **SMTP email account/app password** for OTP and connection emails

### 1. Clone the repository
```bash
git clone https://github.com/Rakesh452-beep/Frigga-Labs.git
cd Frigga-Labs
```

### 2. Backend setup
```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/connectdesk
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_ORIGIN=http://localhost:5173

# SMTP (required for real OTP emails / connection emails)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
MAIL_FROM="Connection Desk <your_email@gmail.com>"
```

> **Note:** For Gmail, use an **App Password** (not your normal Gmail password).

### 3. Frontend setup
```bash
cd ../client
npm install
```

(Optional) create `client/.env` if your API URL is different:
```env
VITE_API_URL=http://localhost:5000/api
```

## Instructions to Run the Application

### Start the backend (Terminal 1)
```bash
cd server
npm run dev
```
Backend runs on: `http://localhost:5000`

### Start the frontend (Terminal 2)
```bash
cd client
npm run dev
```
Frontend runs on: `http://localhost:5173`

### Quick Demo Flow
1. Register a new user (OTP verification flow).
2. Complete your profile (skills, interests, availability).
3. Open **Discover** and connect with another student.
4. The other user sees a **notification badge** on Connections and accepts the request.
5. Once connected, both users can message each other and receive **automated connection emails**.

## Screenshots / Demo

### Landing / Auth Page
![Landing and Auth](./screenshots/01-landing-auth.png)

### Discover Page (Connection Status UI)
Shows student discovery cards with connection actions (`Connect` / `Pending` / `Respond` / `Connected`).
![Discover Page](./screenshots/02-discover.png)

### Connections Page (Requests + Messaging)
Shows incoming/sent requests, accepted connections, and messaging panel.
![Connections Page](./screenshots/03-connections.png)

### Profile Page
Shows profile details, skills, interests, and availability settings.
![Profile Page](./screenshots/04-profile.png)

### Demo Flow (Recommended)
A short GIF/video demo can also show:
- Sign up + OTP verification
- Discover page connect status (`Connect` -> `Pending` -> `Connected`)
- Incoming request notification badge
- Accept connection + messaging
- Connection email notification

## Development Requirements Coverage

### 1. Application Development
- **Problem solved:** Helps students find suitable collaborators based on skills, interests, and availability.
- **Core workflows:** Register/login (OTP) -> build profile -> discover students -> send/accept connection requests -> message connected users -> receive email notifications.
- **Frontend:** Built with React.js (Vite) and React Router.
- **Backend APIs:** Built with Node.js + Express.js REST APIs.
- **Database:** MongoDB integration using Mongoose models.
- **Validation & error handling:** Request validation in controllers, JWT auth middleware, centralized error handler, and user-facing UI error messages.

### 2. Code Quality
- Structured project architecture (`client/` and `server/` separation; routes/controllers/models/middleware/utils).
- Reusable frontend components/context (`Navbar`, `AuthContext`, API helper).
- Consistent API patterns with async error handling wrapper.
- Environment-based configuration (`.env`, `.env.example`).

### 3. Testing & Debugging
Major workflows tested during development:
- User registration, OTP verification, resend OTP, login, and protected session restore (`/auth/me`).
- Profile update (including skills/interests/availability).
- Discover users and send connection request.
- Accept/decline requests and connection status updates.
- Messaging between accepted connections.
- Email notifications (OTP + connection accepted emails) with SMTP config.
- MongoDB Atlas connection troubleshooting and server startup validation.

Debugging/validation performed:
- Verified API responses and error cases (duplicate requests, invalid OTP, unauthorized access, invalid route).
- Verified database operations (user creation, connection status changes, message storage).
- Checked server logs for runtime issues (Atlas connectivity/TLS/network issues) and fixed configuration.

## Known Limitations
- Notifications are based on pending connection requests (polling), not full real-time WebSocket notifications.
- No unread-message counter/read receipts yet.
- No forgot-password/reset-password flow yet.
- Email delivery depends on correct SMTP credentials/network availability.
- Deployment/production hardening (rate limiting, monitoring, CI/CD) can be improved further.

## AI Development Experience (Code0)

> **Detailed submission document:** [CODE0_DEVELOPMENT_ACTIVITIES.md](./CODE0_DEVELOPMENT_ACTIVITIES.md)

I used **Code0** as an AI development assistant during development, debugging, and documentation of this project. Code0 helped me move faster by analyzing the codebase, suggesting fixes, and implementing changes, while I independently tested and verified the final behavior.

### Development Activities (Using Code0)

#### 1. Debugged MongoDB Atlas sign-in/connection issue
- **How Code0 helped:** Code0 inspected the server logs and backend connection flow (`server/src/config/db.js`, server startup) and identified that the Atlas connection was failing (network/IP whitelist/TLS connection issue), which caused the app to fall back to an in-memory database. This explained why existing Atlas users could not sign in.
- **What I independently verified:** I checked the MongoDB Atlas Network Access settings (IP whitelist), restarted the backend, and confirmed the server log showed a successful Atlas connection (`MongoDB connected: ...`) instead of the in-memory fallback.
- **Final outcome:** The backend connected to the correct MongoDB Atlas database and existing users were able to sign in successfully.

#### 2. Implemented Discover page connection-status UI (Connect/Pending/Respond/Connected)
- **How Code0 helped:** Code0 updated the Discover page (`client/src/pages/DiscoverPage.jsx`) to fetch existing connections and map connection status per user, then changed the button behavior to show the correct state instead of always showing `Connect`.
- **What I independently verified:** I tested the Discover page in the running app by sending a connection request and confirming the button changed to `Pending`, and that already-connected users show `Connected` (and incoming requests show `Respond`).
- **Final outcome:** The Discover page now reflects real connection status, preventing duplicate requests and making the collaboration flow clearer.

#### 3. Added notification indicator for incoming connection requests
- **How Code0 helped:** Code0 added notification state/refresh logic in `client/src/context/AuthContext.jsx` and displayed a badge/count on the `Connections` nav item in `client/src/components/Navbar.jsx`, with refresh after connection actions.
- **What I independently verified:** I triggered/checked incoming pending requests and confirmed the navbar showed a notification badge/count and that it updated after opening/responding on the Connections page.
- **Final outcome:** Users can now see when they have pending connection requests through a visible notification indicator in the navbar.

#### 4. Added automated email notification when users get connected
- **How Code0 helped:** Code0 extended `server/src/utils/mailer.js` with a connection-accepted email function and updated `server/src/controllers/connectionController.js` to send emails to both users when a request is accepted (without blocking the API response on email failure).
- **What I independently verified:** I reviewed the SMTP configuration in `server/.env`, tested the accept-connection flow, and confirmed the API completes successfully while email sending is triggered/logged safely when SMTP is configured.
- **Final outcome:** When two users connect, both receive an automated email notification, improving communication and user engagement.
## Recruiter Highlights

- End-to-end **MERN** implementation (frontend + backend + database)
- Real-world features: **auth, OTP email verification, search/discovery, connection workflow, messaging**
- Practical product UX improvements: **notification badges** and **connection status buttons**
- **Email automation** for both verification and successful connection events
- Clean modular structure (controllers/routes/models/middleware/utils)

## Future Improvements
- Real-time notifications/messages with Socket.IO
- Unread message counts and read receipts
- Connection recommendations based on skills/interests
- Deployment (Vercel/Render) with production environment configs

---

**Developed by:** Rakesh Kumar  
**Project:** Connection Desk (Frigga Labs)
