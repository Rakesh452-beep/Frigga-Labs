# Code0 Development Activities (Connection Desk)

## Live Deployment Links

- **Frontend / Live Website:** https://frigga-labs.onrender.com
- **Backend / API:** https://connection-desk.onrender.com

This document records 4 development activities completed using **Code0** for the Connection Desk project. For each activity, it includes how Code0 helped, what was independently verified, and the final outcome.

## 1. Debugged MongoDB Atlas sign-in/connection issue
- **How Code0 helped:** Code0 inspected the server logs and backend connection flow (`server/src/config/db.js`, server startup) and identified that the Atlas connection was failing (network/IP whitelist/TLS connection issue), which caused the app to fall back to an in-memory database. This explained why existing Atlas users could not sign in.
- **What I independently verified:** I checked the MongoDB Atlas Network Access settings (IP whitelist), restarted the backend, and confirmed the server log showed a successful Atlas connection (`MongoDB connected: ...`) instead of the in-memory fallback.
- **Final outcome:** The backend connected to the correct MongoDB Atlas database and existing users were able to sign in successfully.

## 2. Implemented Discover page connection-status UI (Connect/Pending/Respond/Connected)
- **How Code0 helped:** Code0 updated the Discover page (`client/src/pages/DiscoverPage.jsx`) to fetch existing connections and map connection status per user, then changed the button behavior to show the correct state instead of always showing `Connect`.
- **What I independently verified:** I tested the Discover page in the running app by sending a connection request and confirming the button changed to `Pending`, and that already-connected users show `Connected` (and incoming requests show `Respond`).
- **Final outcome:** The Discover page now reflects real connection status, preventing duplicate requests and making the collaboration flow clearer.

## 3. Added notification indicator for incoming connection requests
- **How Code0 helped:** Code0 added notification state/refresh logic in `client/src/context/AuthContext.jsx` and displayed a badge/count on the `Connections` nav item in `client/src/components/Navbar.jsx`, with refresh after connection actions.
- **What I independently verified:** I triggered/checked incoming pending requests and confirmed the navbar showed a notification badge/count and that it updated after opening/responding on the Connections page.
- **Final outcome:** Users can now see when they have pending connection requests through a visible notification indicator in the navbar.

## 4. Added automated email notification when users get connected
- **How Code0 helped:** Code0 extended `server/src/utils/mailer.js` with a connection-accepted email function and updated `server/src/controllers/connectionController.js` to send emails to both users when a request is accepted (without blocking the API response on email failure).
- **What I independently verified:** I reviewed the SMTP configuration in `server/.env`, tested the accept-connection flow, and confirmed the API completes successfully while email sending is triggered/logged safely when SMTP is configured.
- **Final outcome:** When two users connect, both receive an automated email notification, improving communication and user engagement.
