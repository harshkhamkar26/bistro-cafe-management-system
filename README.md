# Bistro Café — Cafe Management & Ordering System

A web-based café experience combining a customer-facing menu and ordering interface with account and order-related workflows.

## Project scope

- Responsive café website and menu browsing
- User registration and login
- Shopping cart interactions
- Contact, gallery, and testimonial sections
- Backend authentication endpoints
- MongoDB/Mongoose persistence with a local fallback, where configured

## Technology

- HTML, CSS, JavaScript
- Node.js and Express
- MongoDB and Mongoose
- JWT-based authentication
- bcrypt password hashing

## Local setup

1. Clone the repository.
2. Install the project dependencies:

   ```bash
   npm install
   ```

3. Configure the environment variables required by the server. Do not commit a real `.env` file or secrets.
4. Start the application using the script defined in `package.json`:

   ```bash
   npm start
   ```

   For development, use `npm run dev` if that script is available.

5. Open the frontend entry page as configured by the project.

> Database availability depends on the local MongoDB configuration. If MongoDB is not running, check the application’s configured fallback behavior and server logs.

## API

The documented authentication routes include:

- `POST /api/signup` — register a user
- `POST /api/login` — authenticate a user

Check the server source for the current route implementation and request schema.

## Security notes

- Keep JWT secrets and database credentials in environment variables.
- Use strong, unique secrets outside development.
- Never commit user data or production credentials.

## Maintainer

**Harsh Khamkar** · [GitHub profile](https://github.com/harshkhamkar26)
