# Ticketing System

A full-stack ticketing system that allows administrators to manage and publish tickets while enabling clients to purchase tickets within available quantities.

The system enforces strict validation rules to prevent overbooking and provides clear error handling when ticket quantities are insufficient or sold out.

## Features
- Admin authentication and login
- Admin ticket management (create, update, publish ticket quantities)
- Client ticket purchasing
- Real-time ticket quantity validation
- Prevents purchasing more tickets than available
- Error handling for insufficient or sold-out tickets

## Core Logic
- If a client attempts to purchase more tickets than available, an error message is displayed
- If tickets are sold out while a client is purchasing, the system prevents the transaction
- Ticket quantity is updated immediately after a successful purchase

## Tech Stack
- Node.js
- Express
- EJS (server-side rendering)
- MySQL
- HTML & CSS

## What I Learned
- Implementing role-based access (admin vs client)
- Building server-side rendered applications using EJS
- Enforcing data integrity using backend validation
- Designing relational database schemas for ticketing systems
- Handling edge cases such as overselling and concurrent purchases
- Writing clean, maintainable backend and frontend code

## Build / Run
1. Install dependencies  
   ```bash
   npm install
   
2. Configure environment variables
Create a .env file in the root directory:

DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=ticketing_system

3. Start the application
npm start

4. Access the application
Open your browser and visit:
http://localhost:3000
