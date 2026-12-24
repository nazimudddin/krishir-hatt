ASSIGNMENT 10  ·  CATEGORY: 0008
KrishiHaat
Farm-to-Home Harvest Pre-Order Platform
Total Marks: 60   |   Main Part: 50   |   Challenge Part: 10

Demo Live Link: https://krishihaat.vercel.app


Candidate Selection & Job Task Letter
Dear Candidates,
We are pleased to inform you that you have successfully passed the first round of the selection process!! 🎉
Your application and skills have impressed us, and we are excited to move forward with you in the next stages. We are excited to have you explore this opportunity with us. This project is designed to assess your skills, creativity, and problem-solving abilities. It will help us understand how you approach challenges and your ability to deliver high-quality solutions.


Project Overview and Discussion
Project Theme: Farm-to-Home Harvest Pre-Order Platform.
What is the Project: KrishiHaat is a full-stack, role-based platform where verified farmer groups sell an upcoming harvest directly to city buyers before it is picked. An Operator (a farmer cooperative or agro-entrepreneur) posts a Harvest Batch, such as "Rajshahi Himsagar Mango, 2,000 kg, harvest on 10 June, BDT 120/kg". Buyers pre-order the number of kg they want and pay online with SSLCommerz. The Admin manages the crop list, verifies operators and watches the platform's analytics. An AI feature powered by Google Gemini helps buyers or operators inside the app.
Why We Should Develop the Project: In Bangladesh, mangoes, lychees, aromatic rice, honey and river fish pass through 3 to 4 middlemen before they reach a city buyer. Farmers get a low price, and buyers pay more for produce they can't trace. With pre-orders, the farmer knows the demand and gets paid before harvest, and the buyer gets fresh produce at a fair price straight from the source.
How the System Works:
A user registers as a User (Buyer) or an Operator (Farmer group). An operator account must be verified by the Admin before it can post batches.
The Admin creates the Crop list (master data), for example Himsagar Mango, Lychee, Chinigura Rice, Sundarbans Honey.
A verified Operator creates a Harvest Batch for one crop, with the district, harvest date, total kg, price per kg, minimum order and delivery charge.
Buyers browse open batches, open the details page and place a pre-order for N kg, then pay with SSLCommerz.
After a validated payment, the order is confirmed and the batch's available kg goes down. When nothing is left, the batch shows Sold Out.
The Operator moves the batch from Open → Dispatched → Delivered, and all of its orders follow. If the harvest fails (flood, storm), the Operator can cancel the batch, and all its paid orders become Refund Pending.
Operator and Admin dashboards show statistics built with MongoDB aggregation.
Stakeholders (3):
Role
What they do
User (Buyer)
Browses batches, places pre-orders, pays with SSLCommerz, tracks orders, sees payment history, uses the AI feature
Operator (Farmer group)
Gets verified, creates and manages harvest batches, sees the buyer list for each batch, updates batch status, cancels a failed batch
Admin
Manages crops (CRUD), verifies operators, manages users, monitors all batches and transactions, sees platform analytics


Similar Websites / Design Inspiration Links:
Chaldal (grocery delivery, Bangladesh): https://chaldal.com/
Khaas Food (traceable produce, Bangladesh): https://www.khaasfood.com/
Farmigo / Local Harvest style pre-order sites: https://www.localharvest.org/
ThemeForest organic farm templates: https://themeforest.net/search/organic%20farm
Note: Use these only for design ideas. Do not copy any website. Your design must be your own.


Ensure the Following Things to Get 100% Mark (No Mark Will Contain)
Include at least 20 meaningful commits on the client side & 12 meaningful commits on the server side with descriptive messages.
Include a README.md file with the project name, purpose, live URL, admin credentials, key features, and any npm packages you have used.
Secure frontend configuration keys using environment variables (.env.local).
Secure your MongoDB, BetterAuth, JWT, SSLCommerz and Gemini credentials using environment variables (.env). The Gemini API key must stay on the server only.
The server must follow the modular pattern taught in Module 57: feature-based modules (e.g. modules/crop, modules/batch, modules/order, modules/payment, modules/ai), each with its own route, controller, service and Mongoose model.
Create a design that encourages recruiters. Color contrast should please the eye & ensure that the website has proper alignment, space, and the website does not express gobindo design.
If we find your project similar to any project of your module / conceptual / assignment, you will get 0 and may miss the chance of any upcoming reward.
Deployment Guideline
If your deployment is not okay, you will get 0 and may miss the chance of our upcoming rewards.
Ensure that your server is working perfectly on production and not throwing any CORS / 404 / 504 errors.
Ensure that your live link is working perfectly and that it is not showing errors on landing in your system.
⚠️ Ensure that the page doesn't throw any error on reloading from any route.
⚠️ A logged-in user must not be redirected to Login on reloading any private route.
Add your production domain to the BetterAuth trusted origins and to the server's CORS allowed origins.
The SSLCommerz success_url, fail_url and cancel_url must point to your deployed server, not localhost.
Logical Data Design & Database Architecture (5 Collections)
Read this design before writing any code. KrishiHaat has 3 stakeholders (User, Operator, Admin) and uses exactly 5 MongoDB collections for its own data: users, crops, batches, orders, payments. Create a Mongoose model for each one inside its module.
Note on BetterAuth: BetterAuth's MongoDB adapter stores users in its own user collection and also creates session, account and verification collections automatically. Treat BetterAuth's user collection as our users collection and add the extra fields with BetterAuth additionalFields. The auto-created auth collections are not counted in the 5.


Collection Overview
Collection
Created / Updated By
Primary Purpose
1. users
BetterAuth (Register) / Update Profile / Admin
Every account, its role and profile; operators also have a farm name and a verified flag
2. crops
Admin (full CRUD)
Master list of crops that batches are created from (like stations in the module)
3. batches
Created and managed by a verified Operator
One upcoming harvest of one crop, with kg capacity and price
4. orders
Created by a User; status follows the batch
A buyer's pre-order of N kg from one batch
5. payments
Created by the SSLCommerz payment flow
Every transaction record (valid, failed or cancelled)


1. users
Field
Type
Description
_id
ObjectId
Auto generated
name, email, image
String
Basic profile (image uploaded through ImgBB or any image host)
role
String
'user' | 'operator' | 'admin' (default 'user')
phone
String
Contact number
district
String
One of the 64 districts of Bangladesh
address
String
Delivery address (for users) or farm address (for operators)
farmName
String
Operators only, e.g. "Barind Mango Growers"
isVerified
Boolean
Operators only. false on register; the Admin sets it to true
createdAt
Date
Account creation time


2. crops
Field
Type
Description
_id
ObjectId
Auto generated
name
String
Unique, e.g. "Himsagar Mango"
category
String
'Fruit' | 'Vegetable' | 'Rice & Grain' | 'Fish' | 'Honey & Dairy' | 'Spice'
image
String
Crop image URL
season
String
e.g. "May to July"
description
String
Short description
isActive
Boolean
Inactive crops cannot be used for new batches (default true)
createdAt
Date
Creation time


3. batches
Field
Type
Description
_id
ObjectId
Auto generated
cropId
ObjectId
Reference to crops
cropName, category
String
Copied from the crop
title
String
e.g. "Rajshahi Himsagar Mango, early harvest"
description
String
Details about the farm, quality and packing
image
String
Batch image URL
district
String
Where it is grown
harvestDate
Date
Expected harvest date; orders close on this date
totalKg
Number
Total kg offered
availableKg
Number
Starts equal to totalKg; goes down after each validated payment
pricePerKg
Number
Price in BDT
minOrderKg
Number
Smallest order allowed, e.g. 5
deliveryCharge
Number
Flat delivery charge per order in BDT
status
String
'open' | 'dispatched' | 'delivered' | 'cancelled' (default 'open')
operatorName, operatorEmail, farmName
String
Copied from the logged-in operator
createdAt
Date
Creation time


4. orders
Field
Type
Description
_id
ObjectId
Auto generated
batchId
ObjectId
Reference to batches
batchTitle, cropName, image, harvestDate
Mixed
Copied from the batch
operatorEmail, farmName
String
Copied from the batch
buyerName, buyerEmail
String
From the logged-in user
buyerPhone, deliveryAddress, deliveryDistrict
String
From the order form
quantityKg
Number
Kg ordered
pricePerKg, deliveryCharge
Number
Copied from the batch at order time
totalAmount
Number
quantityKg × pricePerKg + deliveryCharge, calculated on the server
status
String
'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'failed' | 'cancelled' (default 'pending')
paymentStatus
String
'unpaid' | 'paid' | 'refund_pending' (default 'unpaid')
tranId
String
Unique transaction ID sent to SSLCommerz
createdAt
Date
Order time


5. payments
Field
Type
Description
_id
ObjectId
Auto generated
orderId, batchId
ObjectId
The paid order and its batch
tranId
String
Same as the order's tranId
valId
String
SSLCommerz validation ID (valid payments only)
amount
Number
Amount in BDT
currency
String
'BDT'
status
String
'VALID' | 'FAILED' | 'CANCELLED'
cardType
String
Payment method returned by SSLCommerz (e.g. bKash, VISA)
buyerEmail, operatorEmail, cropName
String
Copied for history and analytics
createdAt
Date
Transaction time


How the 5 Collections Connect
crops → batches: one crop has many batches (batches.cropId).
users (operator) → batches: one operator has many batches (batches.operatorEmail).
batches → orders: one batch has many orders (orders.batchId).
users (buyer) → orders: one buyer has many orders (orders.buyerEmail).
orders → payments: one order has one or more transaction records (a failed try, then a valid one), linked by payments.orderId and tranId.
Logical Workflow (Step by Step)
Register: a user registers as 'user' or 'operator'. An operator is saved with isVerified: false.
Master data: the Admin creates crops in crops.
Verification: the Admin verifies an operator (isVerified: true). Only verified operators can create batches.
Batch: the operator creates a batch from an active crop. It is saved with status: 'open' and availableKg = totalKg.
Pre-order: a buyer orders N kg from an open batch. The server checks the rules below, calculates totalAmount, saves the order as 'pending'/'unpaid' with a unique tranId, and starts the SSLCommerz payment.
Payment: on success, the server validates the payment with SSLCommerz. If valid, the order becomes 'confirmed'/'paid', a VALID record is saved in payments, and the batch's availableKg goes down by quantityKg. On fail or cancel, the order becomes 'failed' and a FAILED/CANCELLED record is saved.
Fulfilment: the operator moves the batch to 'dispatched' and then 'delivered'; every confirmed order of that batch gets the same status. If the operator cancels an open batch, all its confirmed orders become 'cancelled' with paymentStatus: 'refund_pending'.
Batch Status Rules
Batch status now
Can change to
Who
What happens to the batch's orders
open
dispatched
Operator (owner)
Confirmed orders → dispatched
open
cancelled
Operator (owner)
Confirmed orders → cancelled, paymentStatus → refund_pending
dispatched
delivered
Operator (owner)
Dispatched orders → delivered


delivered and cancelled are final. Any other change is not allowed.
Important Business Rules
Only an operator with isVerified: true can create a batch, and only from a crop with isActive: true.
A buyer can order only from a batch that is 'open' and whose harvestDate has not passed.
quantityKg must be a whole number, at least minOrderKg, and not more than availableKg.
totalAmount is always calculated on the server, never taken from the client.
availableKg goes down only after a validated payment. When it reaches 0, the batch shows Sold Out and cannot be ordered.
An operator can edit a batch only while it is 'open', and totalKg cannot be set lower than the kg already sold. A batch can be deleted only if it has no confirmed orders.
A crop that is used by any batch cannot be deleted; the Admin can only make it inactive.
A buyer sees only their own orders. An operator sees only their own batches and the orders of those batches.

Main Part (50 Marks)


The main part covers everything from Layout & Page Structure to the UI Design Requirements below.
Layout & Page Structure
1. Requirement for Navbar
Logo & Brand Name: KrishiHaat logo (e.g. a leaf or basket icon). Keep the same style and size on every page.
Public Navigation Items: Home (/), Harvest Batches (/batches), AI Assistant (if your AI feature has a page), About (/about).
Logged-out Users: show Login and Register buttons.
Logged-in Users: show the profile image. Clicking it opens a dropdown with the user's name, a role badge (User / Operator / Admin), a Dashboard link (goes to the correct dashboard for the role) and Logout.
Make the navbar sticky, highlight the active route, and collapse it into a hamburger menu on mobile.
2. Requirement for Footer
Logo with a short tagline, quick links, crop categories, contact info (email, phone, address), copyright year and social links. Use the new X logo instead of the old Twitter bird.
3. Main Layout & All Pages
Public pages use the main layout (Navbar + page + Footer). Dashboard pages use a separate Dashboard Layout (sidebar + top bar).
Page
Route
Access
Home
/
Public
Harvest Batches
/batches
Public
Batch Details
/batches/[id]
Public (ordering needs a User login)
About / How it works
/about
Public
Login / Register
/login, /register
Public (logged-in users go to their dashboard)
Payment Success / Fail / Cancel
/payment/success, /payment/fail, /payment/cancel
User
User Dashboard
/dashboard/user, /dashboard/user/orders, /dashboard/user/payments
User
Operator Dashboard
/dashboard/operator, /dashboard/operator/add-batch, /dashboard/operator/my-batches, /dashboard/operator/my-batches/[id]
Operator
Admin Dashboard
/dashboard/admin, /dashboard/admin/crops, /dashboard/admin/users, /dashboard/admin/batches, /dashboard/admin/transactions
Admin
Profile
/dashboard/profile
All logged-in users
Not Found
any unknown route
Public


Protect every dashboard route. A logged-out user goes to /login. A user who opens another role's route (e.g. an operator opening /dashboard/admin) goes to their own dashboard or sees a "Forbidden" page.
Authentication System
BetterAuth Setup
Set up BetterAuth with the MongoDB adapter. Add role, phone, district, address, farmName and isVerified as additional fields. role defaults to 'user', and isVerified defaults to false.
Register Page (/register)
Fields: Full Name, Email, Password, Phone, District (dropdown of the 64 districts), and Account Type: User (Buyer) or Operator (Farmer group).
If Operator is chosen, also show Farm / Group Name (required).
Admin cannot be chosen. Check on the server too: if anything other than 'user' or 'operator' is sent, save 'user'.
Password validation (show errors under the field): at least 6 characters, at least one uppercase letter and at least one lowercase letter.
Show a success toast and send the user to their dashboard. Show an error toast on failure (e.g. email already exists).
Login Page (/login)
Email and password login with validation and an error toast for wrong credentials.
Google login with BetterAuth. A Google user gets the 'user' role by default.
After login, send the user to the page they were trying to open; otherwise, to their own dashboard.
Operator Verification
A new operator can log in and see their dashboard, but the dashboard shows a clear banner: "Your account is waiting for admin verification. You can create batches after you are verified." The Add Batch page is blocked until isVerified is true.
Home Page Requirements
Hero / Banner Section: A headline about buying the harvest straight from the farm (e.g. "Pre-order This Season's Harvest, Straight From the Farmer"), a short subtitle, and two buttons: Browse Harvests (/batches) and Sell Your Harvest (/register).
Animation: Use Motion (framer-motion) as taught in Module 57, at least on the banner and on the batch cards (entrance, scroll-reveal or hover).
Dynamic Section: Open Harvest Batches: Show the 6 latest batches with status: 'open' and availableKg > 0. Each card is equal in height and width and shows: image, title, crop name, district, harvest date, price per kg, available kg, farm name and a View Details button.
Extra Section 1: How KrishiHaat Works: 4 steps: Choose a Harvest → Pre-order in kg → Pay Securely → Get It Delivered After Harvest.
Extra Section 2: Your own design, related to the theme. For example: a Crops in Season section with crop cards, Top Districts, Why Buy From Farmers with trust points, or Buyer Testimonials.
Extra sections can use static data, but they must match the KrishiHaat theme and look professional.


Harvest Batches, Batch Details & Pre-Order
Harvest Batches Page (/batches)
Show all batches with status: 'open' in a responsive grid (3 cards per row on desktop, 2 on tablet, 1 on mobile), using the same card as the Home page.
A batch with availableKg of 0 shows a Sold Out badge and its order button is disabled.
Show a friendly empty state when nothing matches.
Search, filter, sort and pagination on this page are part of the Challenge Part.
Batch Details Page (/batches/[id])
Show the large image, title, crop name and category, description, district, harvest date, price per kg, minimum order, delivery charge, available kg out of total kg (a progress bar is a nice touch), and an operator summary (farm name, operator name, district).
If the batch does not exist, show the Not Found page.
Pre-Order Flow (Users Only)
Show a Pre-order Now button.
Logged-out user: send them to /login, and back to this page after login.
Operator or Admin: the button is hidden or disabled with a note: "Only buyers can place orders."
Sold out, not open, or harvest date passed: the button is disabled with the reason.
Order form: Name and Email (read-only), Phone, Delivery District, Delivery Address, and Quantity (kg). While the buyer types the quantity, show a live price summary: kg × price per kg + delivery charge = total.
Validate the quantity on the client and again on the server: a whole number, at least minOrderKg, and not more than availableKg.
On submit, the server recalculates the total, creates the order as 'pending' / 'unpaid' with a unique tranId, and starts the SSLCommerz payment (see Payment).
Dashboard Layout
Build one responsive Dashboard Layout with a collapsible sidebar, a top bar with the user's photo, name and role, and a link back to Home. The sidebar menu changes based on the logged-in role. Overview numbers for the Operator and Admin must come from MongoDB aggregation pipelines ($match, $group, $sum), as taught in Module 60.
1. User Dashboard (Role: user)
Route: /dashboard/user (Overview)
Stats cards: Total Orders, Active Orders (confirmed + dispatched), Total Kg Purchased, Total Spent (BDT).
Route: /dashboard/user/orders (My Orders)
Table (or cards on mobile) of the logged-in user's orders: image, batch title, farm name, kg, total amount, harvest date, order status badge and payment badge (Unpaid / Paid / Refund Pending). Each status has its own color.
Add a status filter (All / Confirmed / Dispatched / Delivered / Cancelled / Failed).
Route: /dashboard/user/payments (Payment History)
Table of the user's records from payments: batch / crop, amount, transaction ID, method, status (VALID / FAILED / CANCELLED) and date.
2. Operator Dashboard (Role: operator)
Route: /dashboard/operator (Overview)
If the operator is not verified, show the verification banner here.
Stats cards built with aggregation: Total Batches, Open Batches, Total Kg Sold, Total Revenue (BDT) (sum of valid payments for this operator's batches).
Route: /dashboard/operator/add-batch (Add a Batch)
Only for verified operators.
Validated form: Crop (dropdown of active crops), Title, Description, Image, District, Harvest Date (a future date), Total Kg, Price per Kg, Minimum Order (kg) and Delivery Charge, all numbers positive.
Operator name, email and farm name come from the session (read-only).
Save with status: 'open' and availableKg = totalKg, then show a success toast.
Route: /dashboard/operator/my-batches (My Batches)
Table of the operator's batches: image, title, crop, harvest date, sold / total kg, price per kg, status badge.
Edit (only while 'open'): a pre-filled form. totalKg cannot go below the kg already sold.
Delete: only when the batch has no confirmed orders, with a confirmation modal.
Status buttons that follow the Batch Status Rules: Mark Dispatched (open), Mark Delivered (dispatched) and Cancel Batch (open, with a confirmation modal that warns that paid orders become Refund Pending).
View Orders opens the batch's order list.
Route: /dashboard/operator/my-batches/[id] (Batch Orders)
The buyer list for one batch, like the passenger list in the module: buyer name, phone, delivery district and address, kg, amount, order status and payment status.
Show a summary at the top: total orders, total kg sold, kg left and revenue for this batch.
3. Admin Dashboard (Role: admin)
Route: /dashboard/admin (Overview Analytics)
Stats cards built with aggregation: Total Users, Total Operators (with how many are waiting for verification), Total Batches, Total Revenue (BDT).
1 chart from an aggregation, for example revenue by crop category or orders per month (Recharts or any chart library).
Route: /dashboard/admin/crops (Manage Crops: full CRUD)
Table of crops: image, name, category, season, status (Active / Inactive).
Add and Edit a crop in a modal or page, Activate / Deactivate it, and Delete it (only if no batch uses it; otherwise show an error toast).
Route: /dashboard/admin/users (Manage Users)
Table of all users: photo, name, email, role, district, joined date and verification status for operators.
Filter by role. Verify or Unverify an operator.
Route: /dashboard/admin/batches (All Batches)
Read-only table of every batch with operator, crop, harvest date, sold / total kg and status, with a status filter.
Route: /dashboard/admin/transactions (Transactions)
Table of all records in payments: transaction ID, buyer, operator, crop, amount, method, status and date, with a status filter. Show total valid revenue above the table.
4. Shared Route: Profile (All Roles)
Route: /dashboard/profile
Show the profile and let the user update Name, Photo, Phone, District and Address (and Farm Name for operators). Email and role are read-only.
After saving, the new name and photo appear in the navbar and the dashboard top bar without logging out.
SSLCommerz Payment Integration
KrishiHaat uses SSLCommerz in sandbox mode (Module 59). Buyers pay the full order amount in BDT when they place a pre-order.
Payment flow:
The buyer submits the order form. The client calls a protected API, e.g. POST /api/orders (or POST /api/payment/init).
The server checks the order rules, calculates totalAmount, saves the order as 'pending' / 'unpaid' with a unique tranId, and calls the SSLCommerz init API with total_amount, currency: 'BDT', tran_id, the buyer's details, and success_url, fail_url and cancel_url on your server.
The server returns SSLCommerz's GatewayPageURL, and the client redirects the buyer to it.
Success: SSLCommerz posts to your server's success route. The server validates the payment with the SSLCommerz Validation API using val_id, and checks that the amount and tran_id match the order. Only if the payment is VALID:
the order becomes 'confirmed' / 'paid',
a VALID record is saved in payments with Mongoose,
the batch's availableKg goes down by the order's quantityKg,
and the server redirects to the client's /payment/success page.
Fail / Cancel: the server marks the order 'failed', saves a FAILED or CANCELLED record in payments, and redirects to /payment/fail or /payment/cancel.
Client pages:
/payment/success: order details (batch, kg, amount, transaction ID) and a button to My Orders.
/payment/fail and /payment/cancel: a clear message that nothing was charged and a button back to the batch.
Test with the SSLCommerz sandbox test cards or mobile banking test numbers. Never trust the amount sent by the client.


🎯 AI Integration (Must)
You can build any AI feature you like (AI-generated comments, a chatbot, image generation, or anything else), as long as it is useful inside KrishiHaat. Use the Google Gemini API as taught in Module 61.
Every AI feature must meet these points:
Server side: the Gemini API key is used only on the Express server (in .env). The client calls your own API (e.g. POST /api/ai/...), never Gemini directly. Keep the code in its own module (modules/ai).
Instructions: give the model a clear system instruction so it acts for KrishiHaat (e.g. a friendly farm-produce assistant) and stays on topic.
Real data: where it makes sense, send relevant data from your database (e.g. the open batches or the crop list) with the prompt, so the answer is about this platform and not generic.
UI: a clean interface with a loading state while the AI is thinking and a friendly error message if the request fails or the free-tier limit is reached.
Placement: the feature must be reachable from the navbar or the right dashboard, and the README must say what the AI feature does.
Ideas (pick one, or do your own):
Idea
Who uses it
What it does
Harvest Assistant chatbot
Buyer
Answers questions like "I need 10 kg of good mango in Dhaka this month" and recommends open batches from your database
AI batch description writer
Operator
Writes an attractive batch description from a few keywords (crop, district, quality) on the Add Batch page
Storage & recipe tips
Buyer
On the batch details page, gives storage tips and simple recipes for that crop
AI price suggestion
Operator
Suggests a fair price per kg from the crop, season and current open batches


Additional Requirements
Loading Page: a custom loading state or skeleton (loading.tsx or a spinner) while data loads on public pages and dashboard routes.
Error Page: a custom 404 Not Found page (not-found.tsx) with a farm-themed illustration and a Back to Home button.
Toast Notifications: use toasts (sonner / react-hot-toast) for register, login, logout, every create/update/delete, status changes, payments and errors. Do not use browser alerts.
Empty States and Confirmations: friendly empty states when there is no data, and a confirmation modal before deleting or cancelling anything.
Seed Data: your live site must look complete: at least 8 crops, 2 verified operators, 10+ batches (some sold out, some dispatched or delivered) and a few paid orders.
UI Design Requirements
Unique Design: First, decide what kind of website you want to make. Then, search online or check out websites like ThemeForest to get ideas for the design. But remember, your website idea shouldn't be similar to any projects you've done before or to any examples in our modules or conceptual sessions. You can also look for free resources on blogs to help with your website.
Keep the main heading style (font, size, color) consistent across all sections.
Keep paragraph spacing balanced and text easily readable.
Maintain uniform image sizes and spacing.
Use the same button style as on the home page.
Ensure good spacing and proper alignment.
Navbar: keep the heading/logo the same style and size as on the home page.
Use a grid layout with equal image sizes.
Keep all cards equal height and width (especially in the batches section).
Use the new X logo instead of the old Twitter bird to match the latest rebrand.
Responsiveness: make it responsive for all devices, including mobile, tablet, and desktop views.
Dashboard UI Requirements
Responsive design for mobile and tablet screens
Consistent color theme
Full-width dashboard
Stats cards and one chart for quick data visualization (Admin overview)
User profile section
Status badges with consistent colors across all dashboards
Resources
https://uiverse.io/
https://devmeetsdevs.com/
https://bootcamp.uxdesign.cc/free-images-and-resources-collection-for-website-c77f2fc46ce5
https://themeforest.net/
https://codecanyon.net/

Challenge Part (10 Marks)


Complete all 4 challenges. Each one has its requirements and an implementation process.
Challenge 1: Server-Side Search, Filter & Sort on Harvest Batches
Requirement: On /batches, add a search bar (by batch title or crop name), filters (crop category and district), and a sort dropdown (Price: Low to High, Price: High to Low, Harvest Date: Soonest). Everything runs on the server with MongoDB, not with .filter() on the client. The filters stay in the URL, so a reload keeps the same results.
Implementation Process:
Keep the values in the URL search params (useSearchParams + router.push).
Call the API with them: GET /api/batches?search=mango&category=Fruit&district=Rajshahi&sort=price-asc
Build the query in the batch service. 

Challenge 2: Token Verification & Role-Based Middlewares
Requirement: As in Module 62, get the token on the client after login and send it with every protected request. On the Express server, create verifyToken, verifyUser, verifyOperator and verifyAdmin middlewares. No or invalid token → 401 Unauthorized; wrong role → 403 Forbidden. Creating or changing a batch also needs a verified operator.
Implementation Process:
Client: get the JWT after login and send it as Authorization: Bearer <token>.
verifyToken: verify the token and put the user's email on req.user.
Role middlewares: find the user by req.user.email and check role (and isVerified for batch create/update). Return 403 if it doesn't match.
Always filter data by req.user.email from the token, never by an email sent in the URL or body.
API
Middlewares
POST /api/orders, GET /api/orders/my, GET /api/payments/my, POST /api/ai/... (buyer features)
verifyToken, verifyUser
POST /api/batches, PATCH /api/batches/:id, DELETE /api/batches/:id, PATCH /api/batches/:id/status, GET /api/batches/:id/orders, GET /api/operator/stats
verifyToken, verifyOperator
POST/PATCH/DELETE /api/crops, GET /api/admin/users, PATCH /api/admin/users/:id/verify, GET /api/admin/batches, GET /api/admin/payments, GET /api/admin/stats
verifyToken, verifyAdmin
GET /api/batches, GET /api/batches/:id, GET /api/crops
Public


Challenge 3: Server-Side Pagination on Harvest Batches
Requirement: /batches shows 9 batches per page with Previous / Next buttons and page numbers. The backend reads page and limit from the query and returns the page plus the total count. Pagination must stay correct when the search, filter or sort changes (go back to page 1).
Implementation Process:
const page = Math.max(1, Number(req.query.page) || 1);
const limit = Number(req.query.limit) || 9;
const [batches, total] = await Promise.all([
  Batch.find(query).sort(sortBy).skip((page - 1) * limit).limit(limit),
  Batch.countDocuments(query),
]);
res.send({ batches, total, page, totalPages: Math.ceil(total / limit) });


Challenge 4: No Overselling of a Batch
Requirement: Two buyers can pay for the last kg at the same moment. The batch's availableKg must never go below 0. If there is not enough kg left when a payment is validated, the order must not be confirmed as normal: mark it 'cancelled' with paymentStatus: 'refund_pending' and show the buyer a clear message.
Implementation Process:
In the success route, after the payment is validated, reduce the kg with one atomic, conditional update:
const updated = await Batch.findOneAndUpdate(
  { _id: order.batchId, status: 'open', availableKg: { $gte: order.quantityKg } },
  { $inc: { availableKg: -order.quantityKg } },
  { new: true }
);


If updated is null, the kg is gone: set the order to 'cancelled' / 'refund_pending' (keep the VALID payment record for the refund) and redirect to the success page with a "sold out, refund pending" message.
Never read availableKg, subtract in JavaScript and save it back; that is how overselling happens.

Optional Requirements & Submission


Optional Requirements (Complete 2 to 5 to Differentiate Your Project)
These carry no marks, but they make your project stand out to recruiters.
Rating & Review: after an order is delivered, the buyer can rate the batch (1–5 stars) and write a short review. Show the farm's average rating on its batch cards.
Second AI feature: add another Gemini feature from the ideas table, or AI image generation for a batch banner.
Invoice PDF: the buyer can download a PDF invoice for a paid order.
Bangla / English toggle: switch the main public pages between Bangla and English.
Dark / Light mode for the public site and the dashboard.
Tech Stack
Area
Technology
Frontend
Next.js (App Router), Hero UI / Daisy UI / shadcn/ui, TypeScript / JavaScript, Motion (framer-motion)
Authentication & Authorization
BetterAuth, MongoDB Adapter, JWT with Role-Based Authentication
Backend
Node.js, Express.js (modular pattern), MongoDB with Mongoose, TypeScript (if you have enough knowledge) / JavaScript
Payment
SSLCommerz (sandbox)
AI
Google Gemini API


What to Submit
Admin Email:
Admin Password:
Operator Email & Password (verified, for quick testing):
User Email & Password (for quick testing):
Live Site Link:
GitHub Repository (Server):
GitHub Repository (Client):
Make sure the test accounts work on the live site and that the seed data covers every flow (open, sold out, dispatched and delivered batches, and paid orders), so the examiner can check everything quickly.



---

## Progress Tracker

> **Last updated:** 2026-12-23  
> **Status legend:** `[x]` Done · `[~]` Partial / differs from spec · `[ ]` Pending  
> **Current repo layout:** Express 5 backend in `src/` (`package.json`) and Next.js 16 frontend in `web/` (`web/package.json`). Original requirements above are untouched.

### 1. Project Setup, Architecture & Deployment
- [x] Modular backend on **Mongoose** with feature modules `crop`, `batch`, `order`, `payment`, `user`, `ai` — each with route, controller, service and model files where applicable (`src/modules/*`).
- [x] Environment variables: server `.env` includes `JWT_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL`; frontend uses only `web/.env.local` (old `web/.env` removed).
- [x] CORS allowed-origins list (`src/app.js`) and BetterAuth `trustedOrigins` (`web/src/lib/auth.ts`).
- [x] `README.md` added: project name, purpose, local URLs, credentials, key features, AI description, env vars, API overview and npm packages. Updated 2026-12-23 with the actual working database credentials, submission details, GitHub repository links (`nazimudddin/krishir-hatt`), Google OAuth env vars, and live URL status (not available — no deployment yet).
- [ ] Git repository initialized with 20+ client commits and 12+ server commits (no git repo detected yet).
- [ ] Production deployment verified (live URL, reload on private routes, deployed SSLCommerz callback URLs, trusted origins).
- [x] Seed data (`npm run seed`): 6 users (admin, 2 verified operators, 1 unverified operator, 2 buyers), 11 crops (1 inactive), 15 batches across open/sold-out/dispatched/delivered/cancelled, 14 orders, 13 payments (VALID/FAILED/CANCELLED). Runs against MongoDB Atlas.

### 2. Database Architecture (5 Collections — Mongoose models)
- [x] **users** (BetterAuth `user` collection; seed stores ObjectId `_id`/`account.userId` so BetterAuth login works): roles `user | operator | admin` (legacy `buyer/farmer` normalized), `phone`, `district`, `address`, `farmName`, `isVerified`.
- [x] **crops**: admin master data with unique `name`, `category` (`Fruit | Vegetable | Rice & Grain | Fish | Honey & Dairy | Spice`), `image`, `season`, `description`, `isActive`; delete blocked when any batch uses the crop.
- [x] **batches**: spec fields (`cropId`, `cropName`, `category`, `title`, `description`, `image`, `district`, `harvestDate`, `totalKg`, `availableKg`, `pricePerKg`, `minOrderKg`, `deliveryCharge`, `status: open | dispatched | delivered | cancelled`, `operatorName`, `operatorEmail`, `farmName`); status transitions cascade to orders.
- [x] **orders**: `batchId`, copied batch fields, buyer fields, `deliveryDistrict`, `quantityKg`, `pricePerKg`, `deliveryCharge`, server-computed `totalAmount`, `status` (`pending | confirmed | dispatched | delivered | failed | cancelled`), `paymentStatus` (`unpaid | paid | refund_pending`), unique `tranId`.
- [x] **payments**: `orderId`, `batchId`, `tranId`, `valId`, `amount`, `currency: BDT`, `status: VALID | FAILED | CANCELLED`, `cardType`, `buyerEmail`, `operatorEmail`, `cropName`, `cropCategory`; records created on payment callbacks only.

### 3. Authentication & Authorization
- [x] BetterAuth MongoDB adapter, `trustedOrigins`, password policy hook, role-lock on update, additional fields (`role`, `phone`, `district`, `address`, `farmName`, `isVerified`); sign-up coerces `user`/`operator` (legacy `buyer→user`, `farmer→operator`), admin only for `ADMIN_EMAIL`.
- [x] `/login` and `/register` routes redirect to existing `/sign-in` and `/sign-up` preserving `?next=`.
- [x] **Google Login (2026-12-23):** Google provider configured in BetterAuth (`web/src/lib/auth.ts`, `GOOGLE_CLIENT_ID` + `GOOGLE_SECRET` from `web/.env.local`, redirect URI `/api/auth/callback/google`); "Continue with Google" buttons added to `/sign-in` and `/sign-up` using `authClient.signIn.social({ provider: "google", callbackURL: nextPath })`, with loading/error states. Google users get the default `user` role.
- [x] **Register Form (2026-12-23):** `/sign-up` now includes a required District dropdown with all 64 Bangladesh districts (`DISTRICT_OPTIONS` from `web/src/lib/districts.ts`) and a required **Farm / Group Name** field shown only when the Operator ("I want to sell" / `farmer` → server `operator`) role is selected; both `district` and `farmName` are validated client-side and sent to `authClient.signUp.email` (stored by BetterAuth hooks).
- [x] Challenge 2 JWT auth: `GET/POST /api/auth/token` exchanges BetterAuth cookie for JWT; client `api()` caches the token, sends `Authorization: Bearer <token>`, retries once on 401, and clears token on logout/user change. Middlewares: `verifyToken`, `verifyRole`, `verifyUser`, `verifyOperator`, `verifyVerifiedOperator`, `verifyAdmin`; data scoped by `req.user.email`.
- [x] Operator verification gate: unverified operator banner on overview, Add Batch screen locked, backend `verifyVerifiedOperator` rejects batch mutations with `403`.
- [x] Smoke-tested with real BetterAuth sessions: sign-in → `/api/auth/token` → JWT works for admin, verified operator, unverified operator and user; wrong-role calls return `403`, missing token returns `401`.

### 4. Layout, Public Pages & Navigation
- [x] `SiteShell` (`web/src/components/site/site-shell.tsx`): sticky navbar with Home, Harvest Batches, AI Assistant, About + active-route highlight, Login/Register buttons, logged-in profile avatar dropdown (name, role badge, Dashboard, Profile, Logout), mobile hamburger; footer with logo/tagline, quick links, crop categories, contact info, copyright, X logo + social icons (inline SVG brand icons). **Fixed 2026-12-23:** wrapper `overflow-x-hidden` made `overflow-y` computed `auto`, creating a scroll container that broke `position: sticky`; changed to `overflow-x-clip` so the navbar stays pinned while scrolling on desktop and mobile with no horizontal overflow.
- [x] Home page (`/`): framer-motion hero, 6 latest open batches with `availableKg > 0`, 4-step How KrishiHaat Works, Crops in Season, Why Buy From Farmers + testimonials, CTA.
- [x] Public `/batches`: server-side search (batch title / crop name), category & district filters, sort (price asc/desc, harvest soonest), URL-synced params (`useSearchParams` + `router.push`), 9 per page with Prev/Next + page numbers, 3/2/1 grid, Sold Out badges, empty/error/loading states.
- [x] `/batches/[id]`: large image, facts, availability progress bar, operator summary, guards (logged-out → `/login?next=`, non-buyer note, sold out/closed status, harvest passed), pre-order form with live price summary, validation, SSLCommerz redirect, retry note; invalid/missing batch renders `notFound()`.
- [x] `/about` page and `/ai` page (buyer chat UI, suggestions, loading, friendly errors; login/role prompts).
- [x] Custom farm-themed `not-found.tsx`, `loading.tsx` states and Sonner `<Toaster />` in root layout.
- [x] `BatchCard` uses framer-motion and equal-height layout; `CropImage` uses category metadata.

### 5. Dashboards & Business Rules
- [x] `DashboardShell`: role menus (`user`, `operator`, `admin`), collapsible desktop sidebar + mobile drawer, top bar with photo/name/role & Back to Home link, session refresh context, logged-out redirect with `?next=`, wrong-role Forbidden screen + redirect to own dashboard.
- [x] `/dashboard` redirects to role dashboard; old `/dashboard/marketplace|inventory|orders|payments` pages removed.
- [x] **User dashboard**: `/dashboard/user` (aggregation stats: Total Orders, Active Orders, Total Kg Purchased, Total Spent + recent orders + quick links), `/dashboard/user/orders` (status filter, desktop table + mobile cards, status/payment badges, Pay Now retry), `/dashboard/user/payments` (summary + payment history with method/status/date).
- [x] **Operator dashboard**: `/dashboard/operator` (verification banner, aggregation stats Total Batches, Open Batches, Total Kg Sold, Total Revenue, recent batches), `/dashboard/operator/add-batch` (verified-only, active-crop dropdown, validated fields, AI description writer, readonly operator details), `/dashboard/operator/my-batches` (table/cards, edit modal with sold-kg guard, delete confirm modal, Mark Dispatched/Delivered, Cancel with warning modal), `/dashboard/operator/my-batches/[id]` (summary cards + buyer list table/cards).
- [x] **Admin dashboard**: `/dashboard/admin` (aggregation stats + Recharts Revenue by Crop Category chart + revenue breakdown + pending operators callout), `/dashboard/admin/crops` (CRUD modal, activate/deactivate, delete with confirm + used-by-batch error toast), `/dashboard/admin/users` (role filters, verify/unverify operator with confirm), `/dashboard/admin/batches` (read-only, status filter), `/dashboard/admin/transactions` (total valid revenue cards, status filter, payments table/cards).
- [x] `/dashboard/profile`: edit name, photo URL, phone, 64-district dropdown, address and farm name (operators); email/role read-only; refreshes session so navbar/top bar update without logout; toasts on save/error.
- [x] Toasts via `sonner`, custom `Modal`/`ConfirmModal` components replacing `window.confirm` in rewritten pages.

### 6. SSLCommerz Payment Integration
- [x] `POST /api/orders` creates pending/unpaid order (server total, unique tranId) and initiates SSLCommerz; `POST /api/payments/initiate` retries an unpaid/failed order.
- [x] Callbacks `/api/payments/success|fail|cancel|ipn`: validates with `sslcz.validate({ val_id })`, checks amount and `tran_id`, redirects to `${FRONTEND_URL}/payment/success|fail|cancel?tranId=...`.
- [x] Challenge 4: atomic `Batch.findOneAndUpdate({_id, status:'open', availableKg:{$gte: quantityKg}}, {$inc:{availableKg:-quantityKg}})` on validated payment; if null → order `cancelled` / `refund_pending`, VALID payment record kept, redirect adds `soldout=1`.
- [x] Frontend `/payment/success`, `/payment/fail`, `/payment/cancel` pages: order lookup by tranId, sold-out/refund-pending message, fail/cancel "nothing charged" + Retry Payment, links to My Orders/batch.
- [x] Smoke-tested: order creation + SSLCommerz init returned a sandbox `GatewayPageURL`; fail callback redirected to `/payment/fail?tranId=...`, marked order `failed` and stored a `FAILED` payment record; invalid `val_id` success callback redirected to `/payment/fail`.
- [ ] Full browser checkout on the SSLCommerz sandbox page with a test card/bKash number not yet exercised end-to-end.
- [x] **Reviewed & hardened 2026-12-21 (sandbox only):** see section 12 for fixes and test results.

### 7. AI Integration (Google Gemini)
- [x] `src/modules/ai` (route/controller/service) with Gemini REST calls; API key read only on Express server (sent via `x-goog-api-key` header, no longer in the query string); model `GEMINI_MODEL` (default `gemini-flash-lite-latest`).
- [x] `POST /api/ai/chat` (`verifyUser`): Harvest Assistant system instruction + live open batches and active crops from MongoDB, short chat history, 429 free-tier and timeout/empty friendly errors.
- [x] `POST /api/ai/batch-description` (`verifyOperator`): AI batch description writer wired to Add Batch page.
- [x] `/ai` UI with loading/typing state, friendly error banner + toast, suggested prompts; reachable from navbar and dashboards.
- [x] **Tested live with real `GEMINI_API_KEY` (2026-12-21):** both AI features return real Gemini answers grounded in live MongoDB data (11 open batches). See section 11 for the fix and full test results.
- [x] Model resilience: `callGemini` tries the configured model first, then falls back across a candidate list (`gemini-flash-lite-latest`, `gemini-3.5-flash-lite`, `gemini-flash-latest`) when a model is retired (404), overloaded (503/5xx), rate-limited (429), times out or returns empty; retired models are remembered and skipped on later calls.

### 8. Challenge Part (10 Marks)
- [x] **Challenge 1:** `GET /api/batches` server-side `search` (title/crop name), `category`, `district`, `sort` (`price-asc`, `price-desc`, `harvest`, `latest`), URL-synced on `/batches` and reset to page 1 on filter change. Smoke-tested category/district/search/sort combinations.
- [x] **Challenge 2:** JWT Bearer tokens with `verifyToken`, `verifyRole`, `verifyUser`, `verifyOperator`, `verifyVerifiedOperator`, `verifyAdmin`; `req.user.email` scoping; client token exchange/cache/refresh.
- [x] **Challenge 3:** Server-side pagination default `limit=9`, response `{ batches, total, page, limit, totalPages }`; Prev/Next + page buttons on `/batches`.
- [x] **Challenge 4:** Atomic conditional stock decrement in payment success handler; oversell → `cancelled` / `refund_pending` + VALID payment record.

### 9. Optional Differentiators (1/5)
- [ ] Rating & Review.
- [x] Second AI feature (AI batch description writer for operators).
- [ ] Invoice PDF.
- [ ] Bangla / English toggle.
- [ ] Dark / Light mode toggle.

### 10. Verification Status (today)
- [x] `npm run seed` succeeds against MongoDB Atlas (seed updated to ObjectId user/account ids so BetterAuth login works).
- [x] `npm run typecheck` and `npm run build` pass in `web/` (all routes compile, including admin pages, profile, operator batch orders and dynamic `/batches/[id]`).
- [x] Backend smoke tests via HTTP (server on `:5000`, Next on `:3000`): health check; batch search/filter/sort/pagination; auth token exchange for all roles; admin stats/users/batches/payments; operator stats/my batches/batch orders; unverified operator blocked; user orders/stats/payments; AI 503 + role checks; crop CRUD + used-crop delete block; operator verify toggle; batch create/edit/status/delete; order create → SSLCommerz init → fail callback → payment record.
- [x] All public and dashboard page routes return `200` and unknown routes return `404`.
- [x] Manual-style browser walkthrough with clicks/visual QA completed via headless Chrome (desktop 1440×900 + mobile 390×844) across all public pages, auth pages, payment results, all role dashboards, profile, navbar dropdown, logout and 404 — see section 13 below for pages checked and fixes applied.
- [ ] Git commits, production deployment and real SSLCommerz live checkout still pending.

### 11. Gemini AI Verification & Fix (2026-12-21)
**Issue found:** `GEMINI_MODEL=gemini-2.0-flash` had been retired by Google (`404: This model models/gemini-2.0-flash is no longer available ... use models/gemini-3.8-flash`), so every AI call failed even though `GEMINI_API_KEY` was valid. Probing the key showed the full Flash models (`gemini-3.8-flash`, `gemini-flash-latest`, `gemini-3.5-flash`, `gemini-3.6-flash`, `gemini-3.7-flash`, `gemini-3.1-flash-lite`) currently return `503 UNAVAILABLE` ("high demand"), while `gemini-flash-lite-latest` and `gemini-3.5-flash-lite` respond `200`.

**Fix (scoped to AI integration only):**
- `src/modules/ai/ai.service.js`: replaced single-model `callGemini` with candidate-chain fallback (`configured model → gemini-flash-lite-latest → gemini-3.5-flash-lite → gemini-flash-latest`); retries next model on 404 (and remembers retired models in a module-level set so they are skipped on later calls), 429, 5xx/503, timeout/network error and empty reply; non-retryable 4xx return immediately; preserves friendly 429/503/502 error messages. Sends the API key in the `x-goog-api-key` header instead of the URL query string. Default model constant is now `gemini-flash-lite-latest`.
- `.env`: `GEMINI_MODEL=gemini-flash-lite-latest` (value only; key unchanged).
- `README.md`: corrected the documented `GEMINI_MODEL` default and noted the fallback behaviour.
- No frontend changes required: `web/src/app/ai/page.tsx` and the Add Batch description writer already matched the `{ reply, batchesConsidered }` / `{ description }` response shapes and error handling.

**Test results (real HTTP calls to Express on :5000 against live MongoDB Atlas; JWTs minted via the app's `signToken` for the existing admin/operator/user accounts, since seed users with known passwords are not present in the current DB):**
- `POST /api/ai/chat` no token → `401 Unauthorized`. ✅
- `POST /api/ai/chat` operator JWT → `403 Forbidden` ("Only user accounts can do this"). ✅
- `POST /api/ai/chat` admin JWT → `403 Forbidden`. ✅
- `POST /api/ai/chat` empty message → `400 "Please type a message."`; >1200 chars → `400 "Message is too long..."`. ✅
- `POST /api/ai/chat` user JWT, "I need 5 kg of good mango in Dhaka..." → `200` in ~1.7 s, reply recommended a real open batch ("mango badg" — Himsagar Mango, Bandarban, ৳100/kg, delivery ৳80) and correctly calculated total ৳580 (`batchesConsidered: 11`). ✅
- `POST /api/ai/chat` with follow-up history → `200`, reply stayed grounded in the listed batches and their delivery charges. ✅
- Live-data grounding check: temporary test crop + open batch inserted, then cleaned up; chat context included the live collections (11 real open batches were present in `batches`; note Mongoose collections are plural `crops`/`batches`/`orders`/`payments`, BetterAuth uses `user`). ✅
- `POST /api/ai/batch-description` user JWT → `403 Forbidden`; missing crop → `400 "Crop name is required."`. ✅
- `POST /api/ai/batch-description` operator JWT → `200`, returned a 3-sentence, 60-word description with no markdown/emojis in ~6.6 s (builder model latency / fallback attempt). ✅
- Retired-model fallback test (in-process with `GEMINI_MODEL=gemini-2.0-flash`): first `chatWithAssistant` returned real answer after auto-fallback (~4.5 s including one 404), second call skipped the retired model (~2.6 s), `writeBatchDescription` returned a real description. ✅
- `/ai` page on `:3000` returns `200`. ✅
- Temp test files removed; leftover empty `batch`/`crop` collections dropped; DB counts unchanged (16 batches, 11 crops, 15 orders, 13 payments, 3 users). ✅

**Remaining issues / notes:**
- Seed accounts (`admin@krishihaat.com`, `operator1@krishihaat.com`, `user@krishihaat.com`) are not in the current database (only 3 real signed-up accounts exist); this task did not re-run the destructive `npm run seed`. Documented seed credentials should be re-seeded before final submission.
- Full Flash Gemini models were intermittently `503 UNAVAILABLE` (Google-side capacity), so requests may take longer when the fallback chain is exercised; fallback keeps the feature working.
- Browser-based UI walkthrough of `/ai` and the Add Batch "AI draft" button (clicking through loading/error states) was not done (no browser automation in this session); API and page-load checks passed.
- Production deployment and real Gemini check from the live domain still pending.

### 12. SSLCommerz Payment Review & Hardening (2026-12-21)
**Mode confirmed:** Sandbox only. `.env` has `SSLCOMMERZ_IS_LIVE=false`; `SSLCOMMERZ_STORE_ID`/`SSLCOMMERZ_STORE_PASSWORD` are the sandbox store credentials; `SERVER_URL=http://localhost:5000`, `FRONTEND_URL=http://localhost:3000`. Callback URLs are built from `SERVER_URL`: `/api/payments/success|fail|cancel|ipn`; redirects go to `${FRONTEND_URL}/payment/success|fail|cancel?tranId=...`.

**Issues found & fixed (only payment-related files touched):**
- **Duplicate payment processing / double stock decrement:** `completePayment` had a non-atomic read-check-act, so concurrent callbacks (IPN + browser success, or double POST) could both validate, both decrement `availableKg` and both create `VALID` records. Added a unique compound index `{ tranId: 1, status: 1 }` on `payments` (`payment.model.js`) and made `createPaymentRecord` idempotent (catches duplicate-key `11000`). The success path now atomically claims the payment by creating the `VALID` record first; only the winner decrements stock and updates the order, and the loser returns `alreadyProcessed: true`. Repeated fail/cancel callbacks no longer create duplicate `FAILED`/`CANCELLED` records.
- **Paid orders could be overwritten by late callbacks:** fail/cancel handling now uses a conditional `Order.findOneAndUpdate({ _id, paymentStatus: "unpaid", status: { $in: ["pending", "failed"] } }, ...)` so a stale fail/cancel callback can never change a confirmed/paid order (and adds no record).
- **Validation network error was treated as failed payment:** if the SSLCommerz validation API is unreachable/times out (library returns an `Error`), the order is left `pending`/`unpaid` with no payment record and no stock change (IPN/retry can reconcile) instead of being marked failed.
- **Restart/re-checkout could orphan an in-flight session:** `initPaymentForOrder` now reuses the order's existing `tranId` while it is still `pending` (including the initial create flow) and generates a new `tranId` only when retrying a `failed` order.
- **Init field bug:** `sslcommerz-lts` reads `productcategory` (no underscore), not `product_category`, so the product category was being sent empty. Now sends both keys.
- **IPN statuses:** `handleIpn` now handles payload `status: FAILED` / `CANCELLED` explicitly (records `FAILED`/`CANCELLED` via `markPaymentFailed`) instead of only the validation path.
- **Sandbox safety guard:** live mode now requires BOTH `SSLCOMMERZ_IS_LIVE=true` AND `ALLOW_LIVE_PAYMENTS=true`. If `SSLCOMMERZ_IS_LIVE=true` is set without `ALLOW_LIVE_PAYMENTS=true`, the server logs a warning and stays on `https://sandbox.sslcommerz.com`, so no real payment can be processed by accident. Documented the optional `ALLOW_LIVE_PAYMENTS` variable in `README.md`.

**Test results — real HTTP + real SSLCommerz sandbox (Express on :5000, live Atlas DB):**
- `POST /api/orders` → `201`, returns `GatewayPageURL` on `sandbox.sslcommerz.com`, order saved `pending`/`unpaid`. ✅
- Checkout URL reachable (`200`, easyCheckout page). ✅
- `POST /api/payments/initiate` while `pending` → `201`, same `tranId` reused, sandbox URL. ✅
- `POST /api/payments/fail` (twice) → `302` to `FRONTEND/payment/fail?tranId=...`; order `failed`/`unpaid`; exactly **1** `FAILED` record. ✅
- `POST /api/payments/cancel` (twice) → `302` to `FRONTEND/payment/cancel?tranId=...`; exactly **1** `CANCELLED` record. ✅
- Retry after failure via `/api/payments/initiate` → new `tranId` generated, order back to `pending`/`unpaid`, sandbox URL. ✅
- `POST /api/payments/success` with a fake `val_id` (real sandbox validation API called) → redirects to `/payment/fail`; order `failed`/`unpaid`; **0** `VALID` records, **1** `FAILED`; batch `availableKg` unchanged. ✅
- Success callback with missing `val_id`, and callback for unknown `tran_id` → both redirect to `/payment/fail` without errors. ✅

**Test results — in-process gateway-mock logic tests (temporary batch/orders, cleaned up; 28 checks total, all passed):**
- Happy path: validated `VALID` payment → redirect `/payment/success?tranId=...`; order `confirmed`/`paid`; stock decremented once; `VALID` record saved with `valId`/`cardType`. ✅
- Duplicate sequential success + IPN → redirect success, `alreadyProcessed`, stock decremented only once, one `VALID` record. ✅
- 4 concurrent callbacks (`handleSuccess` ×3 + `handleIpn`) → one `VALID` record, stock decremented once, order `confirmed`/`paid`, all succeeded. ✅
- Stale `handleFail` on a paid order → order stays `confirmed`/`paid`, no `FAILED` record added. ✅
- Oversell (3 orders × 10 kg vs 20 kg stock): first two paid, third → `cancelled`/`refund_pending`, redirect includes `soldout=1`, `VALID` kept for refund, `availableKg` ends at `0` (never negative). ✅
- Amount mismatch (validated amount ≠ order total) → redirect fail, order `failed`/`unpaid`, `FAILED` record, no `VALID`, stock untouched. ✅
- Validation network error → redirect fail, order stays `pending`/`unpaid`, no payment record, stock untouched. ✅
- IPN `FAILED` (twice → one record) and `CANCELLED` (one record), order `failed`/`unpaid`. ✅
- Missing `val_id` in success → order `failed` + one `FAILED` record. ✅
- Sandbox guard: `SSLCOMMERZ_IS_LIVE=true` alone → `baseURL = https://sandbox.sslcommerz.com`; with both flags true → `https://securepay.sslcommerz.com`; local `.env` still sandbox. ✅

**DB state after tests:** restored exactly to baseline — 15 orders, 13 payments, 16 batches, 11 crops, 3 users; temp orders/payments/batch deleted. Unique index `tranId_1_status_1` present on `payments`. Temp scripts removed.

**Remaining issues / notes:**
- Full interactive card/bKash entry on the SSLCommerz hosted EasyCheckout page was not automated (it is an Angular SPA with card/OTP steps); real init + real validation + mocked success path were tested instead. Manual browser checkout with an SSLCommerz sandbox test card is still recommended.
- When deployed, `SERVER_URL` must be the public HTTPS API domain (and `FRONTEND_URL` the public site) so SSLCommerz callbacks/IPN reach the server; on localhost the browser callbacks work but IPN cannot reach `localhost:5000`.
- Seed accounts are still absent from the current DB (only the 3 signed-up accounts exist) — unchanged from section 11.
- The `sslcommerz-lts` library logs a Mongoose deprecation warning for `new: true` in `findOneAndUpdate` (existing library/internal usage); harmless for now.

### 13. Manual-Style Browser UI QA (2026-12-21, Puppeteer + headless Chrome)
Harness: headless Chrome via `puppeteer-core` (installed in the temp dir, not in project deps), desktop 1440×900 + mobile 390×844, screenshots + console/page-error/failed-request capture. Auth uses temporary BetterAuth session rows for the 3 existing accounts (deleted at the end; no passwords changed).

#### ✅ Home (`/`)
- Desktop: hero, 6 latest open batch cards (equal height), How It Works, Crops in Season, Why Buy From Farmers + testimonials, CTA and footer all render correctly; sticky header with active-route highlight ("Home"); scroll-reveal animations fire correctly when scrolled.
- Mobile (390px): **found & fixed** hero content overflow — the hero grid had an implicit `auto` column (442px) inside a 358px container, clipping the H1/paragraph/buttons on the right; added `grid-cols-1` to the grid (`landing.tsx`). Also the hero pill badge (369px) slightly overflowed — hid the divider + "Harvested after you order" text below `sm`. After fix: H1 right edge 374px within 390px viewport, no horizontal scroll.
- **Found & fixed** missing favicon (`/favicon.ico` 404 console error on every page): added `web/src/app/icon.svg` matching the brand mark.
- Mobile hamburger opens the full menu (Home, Harvest Batches, AI Assistant, About, Login, Register) with active highlight and no overflow. ✅

#### ✅ Harvest Batches (`/batches`)
- Desktop: 3-column grid, 9 cards/page, `12 open batches found`, pagination `Previous 1 2 Next` with correct `Showing 1–9 of 12`, category/district/sort selects populated, breadcrumb/CTA band and footer render correctly. No console errors.
- Search "mango": URL becomes `?search=mango`, cards update to 4, server API called with `search=mango`. ✅
- Filters Category=Fruit, District=Rajshahi, Sort=Price Low→High: URL `?search=mango&category=Fruit&district=Rajshahi&sort=price-asc`, server called with all params, 2 cards. ✅
- Reload keeps URL params and select/input values (search input, selects repopulated, 2 cards). ✅
- Pagination: clicking `Next` → `?page=2`, 3 cards shown, Previous enabled. ✅
- Empty state (`?search=zzzznomatchzzz`): 0 cards, friendly "No harvest batches match your search" panel with reset option. ✅
- Mobile 390px: 1 column, 9 cards, no horizontal overflow, filters stack vertically. No issues found.
- Note (not fixed): some seed batch images do not match their crop (e.g. honey/brinjal cards show mango/watermelon photos) — this is seed data, not a UI bug.

#### ✅ Batch Details (`/batches/[id]`)
- Public desktop: large image, crop/category chips, OPEN badge, operator + district + harvest metadata, 6 fact cards (crop, district, harvest date, price/kg, minimum order, delivery charge), availability progress bar (`1,500 kg / 2,000 kg · 25% pre-ordered`), operator summary card, sticky pre-order card — all render correctly with no console errors/broken images and a single `<h1>`.
- Logged-out "Pre-order Now" click redirects to the auth page with `?next=/batches/<id>` (lands on `/sign-in?next=…`, which is the existing alias for the login flow). ✅
- Logged-in buyer: clicking "Pre-order Now" opens the order form pre-filled with read-only name/email; live price summary works (`10 kg × ৳120 = ৳1,200` + `৳150` delivery = `৳1,350`); submitting 2 kg shows inline alert "Minimum order for this batch is 5 kg." plus "Please select your delivery district."; valid 10 kg clears the quantity error. Form does not submit a real order during QA. ✅
- Operator account: button disabled with amber note "Only buyers can place orders. You are signed in as an operator." ✅
- Sold out batch (`Sundarbans Deshi Ghee`): shows `SOLD OUT` badge, disabled button and red note "Sold out — every kilogram in this batch has been pre-ordered." ✅
- Invalid id (`/batches/not-a-real-id`): renders the custom 404 "This field hasn't been planted yet" page. (API returns 400 for the invalid id, logged in console — expected.) ✅
- Mobile 390px: no horizontal overflow, single-column content, image/metadata/form fit correctly. No UI issues found.

#### ✅ About (`/about`)
- Desktop: hero (`Pre-order the harvest before it leaves the farm.`), three trust cards, "Four steps from soil to your table", role cards (buyers / operators / admins), batch lifecycle rules, CTA band and footer all render correctly; active nav highlight is "About"; no console errors or broken images.
- Mobile 390px: no horizontal overflow, headings/cards stack properly. No UI issues found.

#### ✅ AI Assistant (`/ai`)
- Logged-out: friendly sign-in gate with example questions and Login/Register CTAs; no input shown. ✅
- Logged-in buyer: suggestions, textarea, Enter-to-send, disabled send when empty/sending, typing indicator + spinner, real Gemini reply grounded in live batches, toast/error handling; mobile 390px no overflow. ✅
- **Found & fixed** raw Markdown in assistant replies: Gemini returns `**bold**`, `*`/`-` bullets and numbered lists which were rendered as literal characters. Added a small safe React renderer `web/src/components/ai/message-markdown.tsx` (bold/italic/code/headings/lists, no `dangerouslySetInnerHTML`, no new dependency) and used it in the assistant bubble (`web/src/app/ai/page.tsx`). Replies now render as formatted lists with bold labels. ✅
- **Found & fixed** spurious `401 POST /api/ai/chat` on the first request of a session: `site-shell` called `syncAuthTokenForUser(undefined)` while the BetterAuth session was still loading, which cleared the token cache to `null`; `getAuthToken()` then returned `null` without calling `/api/auth/token`, so the first protected request went out unauthenticated and only succeeded on the 401 retry. `syncAuthTokenForUser` in `web/src/lib/client.ts` now ignores empty-email calls (explicit logout still clears the token). Verified: token exchange happens first and the chat POST returns `200` on the first attempt. ✅

#### ✅ Login / Register (`/login`, `/register` → `/sign-in`, `/sign-up`)
- Login desktop/mobile: dark split-screen layout renders cleanly with brand, sign-in card, email/password fields, show-password toggle, submit button and sign-up link; mobile stacks to a single card with no overflow. Empty submit shows inline errors ("Email address is required.", "Password is required."); wrong credentials show the "Invalid email or password" alert/toast (the 401 from BetterAuth is expected for bad credentials) and the button re-enables. Logged-in user opening `/login?next=/ai` is redirected to `/ai`. ✅
- Register desktop/mobile: two-column layout, Buyer/Seller role cards (`aria-pressed`), full name/email/phone/password/address fields; switching to seller updates the copy to "Farm address" and label/placeholder, and submit text changes accordingly. Validation works on client: empty submit shows required errors for all fields; invalid email; password checks for 6+ chars, uppercase and lowercase each show under the field. Logged-in user opening `/register` is redirected to `/dashboard/user`. No horizontal overflow, no broken images, no console errors. ✅
- Notes (spec gaps, not UI bugs; auth pages were intentionally left untouched in this QA pass): `/login` and `/register` redirect to the existing `/sign-in` & `/sign-up` pages, which have no Google login button, no 64-district dropdown and no Farm/Group Name field for operators (role is sent as legacy `buyer`/`farmer` and mapped server-side). **(Resolved 2026-12-23 — see section 14.)**

#### ✅ Payment result pages (`/payment/success`, `/payment/fail`, `/payment/cancel`)
- Logged-out on `/payment/success?tranId=…`: private gate "Sign in to view your payment result" with Login CTA preserving `?next=` back to the exact result URL. ✅
- `/payment/success` with a real paid order (`KH-1797867298255-C6A599`): green header "Payment successful!", batch, quantity (5 kg), farm, amount (৳580), transaction ID, `Confirmed` badge, `Paid`, order date, "Go to My Orders" and "Browse more harvests" buttons; no console errors. ✅
- Refund-pending branch (`?soldout=1` / cancelled order): amber header "Payment received — but the batch sold out" with refund explanation, refund-pending notice box and "Back to Batch" link. ✅
- `/payment/fail?tranId=…` (unpaid/pending order): red header "Payment failed", "nothing was charged" copy, order details, green reassurance box, enabled "Retry Payment" button (not clicked to avoid creating another gateway session), "Back to Batch" and "My Orders". No-tranId visit shows a friendly "No transaction reference was provided." note. ✅
- `/payment/cancel?tranId=…`: slate header "Payment cancelled", "Nothing was charged" copy and same action buttons. ✅
- Mobile 390px: single-column card, no horizontal overflow. No UI issues found.

#### ✅ User Dashboard (`/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/payments`)
- Overview: sidebar (Overview, My Orders, Payment History, AI Assistant, Profile + Back to Home/Logout), top bar with avatar/name/role + Back to Home, stats cards (Total Orders `2`, Active Orders `1`, Total Kg Purchased `5 kg`, Total Spent `৳580`), Recent Orders list with status/payment badges and Quick Actions cards all render correctly; no console errors. ✅
- My Orders: 2 orders with batch thumbnail/title, transaction ID, farm, qty, total, harvest date, `Confirmed`/`Paid` and `Pending`/`Unpaid` badges, "View Batch" link and "Pay Now" on the pending order (not clicked to avoid starting a payment); status filter pills with counts (`All 2`, `Confirmed 1`, …) correctly filter the list (`Confirmed 1` → 1 row; `Failed 0` → empty list). ✅
- Payment History: summary cards, table row for `KH-1797867298255-C6A599` (`VISA-City Bank`, `VALID`, ৳580, date) matching the DB; layout clean. ✅
- Role protection: user opening `/dashboard/admin/crops` is redirected back to `/dashboard/user`. ✅
- Mobile 390px: hamburger opens the sidebar drawer (all links + Back to Home, close button), no horizontal overflow, stat cards stack full-width. ✅ (The bottom-left "N" badge in dev screenshots is the Next.js dev indicator, not part of the UI.) No UI issues found.

#### ✅ Admin Dashboard (`/dashboard/admin`, crops, users, batches, transactions)
- Overview: admin sidebar (Overview, Manage Crops, Manage Users, All Batches, Transactions, Profile), stats cards (Total Users, Total Operators, Total Batches, Total Revenue `৳377,400`), Recharts "Revenue by Crop Category" bar chart + Revenue Breakdown panel + Quick Links all render; bars animate in to full size (initial screenshot caught them mid-animation); mobile no overflow, chart renders, drawer works. **Fixed** confusing hint on the Total Users card (`1` buyers vs `2 total accounts on KrishiHaat`) → now reads "Registered buyer accounts". ✅
- Manage Crops: 11 rows with image, name, truncated description, category, season, Active/Inactive badge and Edit / Deactivate|Activate / Delete actions; Add Crop modal has all fields (name, category select with 6 options, season, image, description, active checkbox) and inline validation ("Crop name is required.", etc.); Edit Crop modal prefilled with Himsagar Mango values; Delete confirm modal warns and confirming a crop used by batches (Himsagar Mango) shows toast "This crop is used by existing batches and cannot be deleted. Make it inactive instead." and the crop remains (400 from API is the expected block). ✅
- Manage Users: 3 accounts with avatar, name, email, role badge, phone, joined date, verification badge; role filter pills (All/Users/Operators/Admins) filter correctly; Unverify opens a confirmation modal ("Remove operator verification?") with Keep Verified / Unverify Operator (dismissed without mutating). Note: operator row shows farm name next to name (same string as name in current data). ✅
- All Batches: read-only table of all 16 batches with operator/crop/harvest/sold-total/price/status, status filter pills work (`Cancelled` → 1 row). ✅
- Transactions: summary cards (Total Valid Revenue `৳377,400`, Valid Payments 12, Shown In Table 14, Shown Valid Amount), status filter pills (`Valid` → 12 rows), table with tranId/valId, buyer, operator, crop/batch, amount, method, status badge and date matches DB records. ✅
- Role protection: admin opening `/dashboard/user/orders` is redirected to `/dashboard/admin`. ✅

#### ✅ Profile, Navbar dropdown, Logout, 404 & Token flow
- **404 (`not-found.tsx`)**: desktop & mobile farm-themed "This field hasn't been planted yet" page with Error 404 eyebrow, Back to Home / Browse Harvest Batches links, no broken images or overflow; Back to Home navigates to `/`. ✅
- **Navbar profile dropdown**: clicking the avatar on `/batches` opens the menu with user name/email, role badge, Dashboard, Profile and Logout; Dashboard link navigates to `/dashboard/user`. ✅
- **Profile (`/dashboard/profile`)**: user form fields (name, photo URL, phone, district dropdown 64+1 options, address), email disabled/read-only, save button disabled until dirty; saving "Md Najim Uddin QA" shows toast "Profile updated successfully." and updates the dashboard top bar + sidebar live; name restored to "Md Najim Uddin". Operator profile shows the Farm / Group Name field. Mobile no overflow. **Found & fixed** profile identity card visual bug: the avatar and dark name were clipped/overlapping the green banner (`-mt-10` row without stacking context). Reworked the row to `items-start`, gave the avatar `relative z-10 -mt-10` and the name block `pt-1` (`web/src/app/(dashboard)/dashboard/profile/page.tsx`); verified desktop + mobile. ✅
- **Logout**: dropdown Logout shows toast, clears `krishihaat_jwt_token`, revokes the session and restores Login/Register buttons in the navbar. ✅
- **Token flow fix** (`web/src/lib/client.ts`, `site-shell.tsx`, `dashboard-shell.tsx`): previously a first protected request could fire without a token (401 then retry) because the token cache was seeded with `null` while the BetterAuth session was loading; meanwhile a naive fix caused logged-out public pages to hit `/api/auth/token` (401). Final behaviour: `syncAuthTokenForUser` runs only after `!isPending` and resets the cache to `undefined` when a signed-in user has no/mismatched token; `getAuthToken` checks the same-origin BetterAuth `/api/auth/get-session` first so logged-out visitors skip the token endpoint. Verified: logged-out `/` and `/batches` only call `get-session` + public `/api/batches` (no 401); fresh-browser logged-in user orders, AI chat and admin overview call `GET /api/auth/token` first then 200 API responses with zero 401s. ✅
- **Post-QA DB integrity check**: all three accounts still `Md Najim Uddin`; crops 11 (Himsagar Mango present, Black Rice inactive); batch `6b293fc6d1488976f8c14706` open / 15 of 20 kg available; counts user 3, crops 11, batches 16, orders 16, payments 14. Temporary `QA Puppeteer` sessions deleted; Puppeteer harness kept out of project dependencies.

> **QA pass complete** — every public page, auth alias, payment result branch, all three role dashboards, profile, navbar dropdown, logout and 404 were exercised in headless Chrome (desktop 1440×900 + mobile 390×844). Actual UI fixes applied: home mobile hero overflow, favicon, AI Markdown rendering, token-flow 401s, profile card overlap, admin "Total Users" hint.

### 14. Google Login & Register Form Requirements (2026-12-23)
**Status: completed and tested.**

#### ✅ 1. Google Login
- `web/src/lib/auth.ts`: added `socialProviders.google` with `clientId: process.env.GOOGLE_CLIENT_ID` and `clientSecret: process.env.GOOGLE_SECRET` (also accepts `GOOGLE_CLIENT_SECRET`); credentials stay server-side in `web/.env.local`.
- Added shared `GoogleIcon` (`web/src/components/ui/google-icon.tsx`) and "Continue with Google" buttons on both `/sign-in` and `/sign-up` (also served by `/login` and `/register` redirects), matching the existing dark auth card design; disabled/loading state ("Redirecting to Google...") and inline error handling; preserves the `?next=` return path via `callbackURL`.
- New Google users fall through the existing `databaseHooks.user.create.before`, receiving the default `role: "user"`; existing role/admin/verification rules unchanged.
- **Tests:** `POST /api/auth/sign-in/social` with `{ provider: "google", callbackURL: "/dashboard" }` returns `200` with a valid `https://accounts.google.com/o/oauth2/v2/auth` URL containing the configured client ID and `redirect_uri=http://localhost:3000/api/auth/callback/google`; clicking the Google button in headless Chrome on both `/sign-in` and `/sign-up?next=/batches` navigates to that Google OAuth URL with no console/page errors. Full Google consent callback requires manual Google login in a browser.

#### ✅ 2. Register Form
- `web/src/app/(auth)/sign-up/page.tsx`: added required **District** `<select>` populated from `DISTRICT_OPTIONS` — all 64 Bangladesh districts (verified 64 options + placeholder) — with `MapPin`/`ChevronDown` styling matching the form, client validation ("Please select your district.") and `district` sent to `authClient.signUp.email`.
- Added required **Farm / Group Name** field (`#signup-farm`, placeholder `e.g. Barind Mango Growers`) rendered only for the Operator/Seller role (`role === "farmer"`, normalized to `operator` server-side), with client validation ("Farm or group name is required.") and `farmName` sent to `authClient.signUp.email` (empty for buyers). Switching back to buyer clears the field and its error; role text/behavior otherwise unchanged.
- **Tests:** `npm run typecheck` and `npm run build` in `web/` pass. Headless Chrome (desktop 1440×900 + mobile 390×844) on `/sign-up`: Google button visible, 65 district `<option>` elements, Farm/Group field hidden for buyer and visible/`required` for seller, empty submit shows all expected inline errors including "Farm or group name is required." and "Please select your district.", no horizontal overflow, no console/page errors. Live sign-up API tests (temporary accounts cleaned up afterwards): operator with `district: "Rajshahi"`, `farmName: "QA Growers"` saved `role: "operator"`, `district: "Rajshahi"`, `farmName: "QA Growers"`, `isVerified: false`; buyer with `district: "Dhaka"` saved `role: "user"`, `district: "Dhaka"`, `farmName: ""`. Temporary users/accounts/sessions removed; DB restored.

### 15. README & Submission + Sticky Navbar (2026-12-23)
**Status: completed and tested.**

#### ✅ 1. README & Submission
- `README.md` now includes actual current-database working credentials for all three roles (verified by live `POST /api/auth/sign-in/email` returning `200` and correct role):
  - Admin: `mdnajimuddin1199@gmail.com` / `Admin@123`
  - Operator (verified): `mdnajimuddin@gmail.com` / `Operator@123`
  - User (buyer): `mdnajimuddinb@gmail.com` / `User@123`
- Reset the credential password hashes for those three existing DB accounts to the documented values (existing orders/batches preserved; verification login sessions deleted afterwards).
- Added **Submission Details** section matching the assignment's submit fields (admin/operator/user credentials, live link, server/client repo links) and top-level links.
- GitHub links point to the actual remote: **Server / monorepo root** `https://github.com/nazimudddin/krishir-hatt`, **Client** `https://github.com/nazimudddin/krishir-hatt/tree/main/web` (single repository with `server/` root + `web/` client).
- Live URL: no deployment is available for this repository (checked `.env`/config/git remote; the assignment's `krishihaat.vercel.app` sample and similarly named Vercel sites are not this codebase), so README clearly marks the live URL as not available yet rather than linking an unrelated site.
- Current DB counts documented: 11 crops, 16 batches, 17 orders, 15 payments. Also documented the Google OAuth env vars (`GOOGLE_CLIENT_ID`, `GOOGLE_SECRET`) and updated auth feature notes for Google login + district/farm-name registration fields.

#### ✅ 2. Sticky Navbar
- Root cause found: `Position: sticky` was already on `header`, but the public `SiteShell` wrapper used `overflow-x-hidden`; CSS computes `overflow-y` to `auto` when `overflow-x` is hidden, creating a scroll container that broke sticky positioning (headless Chrome measured `header.top = -892px` after scrolling 900px).
- Fix: changed the `SiteShell` wrapper class from `overflow-x-hidden` to `overflow-x-clip` in `web/src/components/site/site-shell.tsx`; design, dimensions, active-route highlight, scrolled shadow/height transition and responsive mobile menu are unchanged.
- **Tests (headless Chrome, `/batches`):** desktop 1440×900 — after scrolling `1725px`, header `top = 0` and compact scrolled style active; mobile 390×844 — after scrolling `1200px`, header `top = 0`, hamburger menu opens over content, `scrollWidth === innerWidth === 390` (no horizontal overflow), no console/page errors. `npm run typecheck` and `npm run build` pass.

### 16. MongoDB Connection Lifecycle Fix for Vercel Google Login (2026-12-24)
**Status: completed and tested.**

#### Root cause
- `web/src/lib/auth.ts` created a bare `new MongoClient(MONGODB_URI)` at module scope, passed the derived `db`/`client` to `mongodbAdapter`, and never explicitly connected or cached the connection on `globalThis`.
- The MongoDB Node driver auto-connects lazily on the first operation. If that initial connection attempt fails (e.g. serverless cold-start network blip on Vercel), the driver closes the topology inside `_connect()` but leaves the closed topology object attached to the client. Later operations (such as BetterAuth creating a verification record during Google OAuth) see the closed topology and throw `MongoTopologyClosedError: Topology is closed`, poisoning that warm serverless instance for all subsequent requests.
- BetterAuth's adapter also held the original `db`/`client` pair for the lifetime of the module, so a replaced/reconnected client would not have been picked up.
- No premature `client.close()` or `mongoose.disconnect()` exists in the web auth path; the Express server only closes its own Mongoose connection on shutdown.

#### Fix
- Added `web/src/lib/mongodb.ts` — a shared serverless-safe MongoDB connection manager:
  - Caches a single connected `MongoClient` promise on `globalThis` (`__krishiHaatMongo`) so invocations reuse the same connection pool.
  - Explicitly awaits `client.connect()` and uses `appName: "krishi-haat-web"`, `maxPoolSize: 10`, `serverSelectionTimeoutMS: 10000`.
  - On a failed initial connection, closes that failed client and clears the cached promise so the next request creates a fresh client instead of reusing a closed topology.
  - On later calls, `await client.connect()` is a no-op while connected and re-establishes the topology if the cached client was closed; a reconnect failure clears the cache for a fresh retry.
  - The shared client is never closed after an individual request.
- Updated `web/src/lib/auth.ts` — BetterAuth config moved into a `createAuth(client, db)` factory; exported `getAuth()` returns a cached `Auth` instance bound to the current live shared client, replacing it if the connection manager had to recreate the client. `validatePasswordPolicy` and all hooks/additional fields/social providers unchanged.
- Updated `web/src/app/api/auth/[...all]/route.ts` — `GET`/`POST` handlers now `await getAuth()` before delegating to `toNextJsHandler(auth)`, ensuring MongoDB is connected before BetterAuth handles OAuth/email requests.
- Updated `web/src/lib/auth-client.ts` — uses the exported `Auth` type for `inferAdditionalFields<Auth>()` (type-only change; client behavior unchanged).

#### Tests
- `npm run typecheck` and `npm run build` in `web/` pass.
- Connection-manager test (temporary script, cleaned up): invalid `MONGODB_URI` fails without poisoning the cache; next call with the real URI connects and pings; subsequent calls return the same cached client; after closing the client it reconnects and pings successfully with the same shared instance.
- Production Next server test (`next start -p 3100`): `GET /api/auth/get-session` `200`; `POST /api/auth/sign-in/social` with Google returned `200` and a valid `https://accounts.google.com/...` URL on two consecutive requests; home page `200`. The 2 verification records inserted by the test requests were removed afterwards; no secrets logged.

### 17. Production JWT Token Exchange Fix for Vercel (2026-12-24)
**Status: completed and tested.**

#### Root cause
- BetterAuth stores its session cookie on the deployed frontend origin (Vercel). `web/src/lib/client.ts` requested the JWT directly from `${API_URL}/api/auth/token` with `credentials: "include"`, but `API_URL` is the separate Express backend origin. Browsers never send the frontend-scoped BetterAuth cookie to that cross-origin backend, so `req.headers.cookie` was empty on Express, `/api/auth/token` returned `401`, no Bearer token was attached to API calls, and authenticated routes such as `GET /api/admin/users` returned `401 Unauthorized`.
- Locally this was masked because `localhost:3000` and `localhost:5000` share the same host cookie jar (cookies are not port-scoped); on Vercel's separate origins the cookie is not sent.
- The BetterAuth session itself was healthy (`get-session` returned the admin user), which is why the role-based sidebar appeared while API requests failed.

#### Fix
- Added `web/src/app/api/auth/token/route.ts` — a same-origin handoff on the frontend origin:
  - Exposes `GET`/`POST /api/auth/token` (`dynamic = "force-dynamic"`).
  - Requires the incoming frontend cookie header, forwards it server-side to `${NEXT_PUBLIC_API_URL}/api/auth/token` with `cache: "no-store"` and a 15s timeout, and returns the Express status/JSON unchanged. No tokens or secrets are logged.
  - The static `token` route resolves ahead of BetterAuth's `[...all]` catch-all.
- Updated `web/src/lib/client.ts` — `getAuthToken()` now calls the same-origin `/api/auth/token` proxy instead of the cross-origin API URL. The JWT is still stored/cached and sent as `Authorization: Bearer <token>` on protected API requests; Express's existing `/api/auth/token`, JWT signing, `verifyToken` and role middleware remain unchanged.
- No unrelated features, auth pages, backend middleware, or env files were changed.

#### Tests
- `npm run typecheck` and `npm run build` in `web/` pass; `/api/auth/token` is listed as a dynamic route alongside `/api/auth/[...all]`.
- Live integration test against Next (`:3000`) + Express (`:5000`) + MongoDB Atlas using a temporary BetterAuth account promoted to `admin`:
  - `POST /api/auth/sign-in/email` → `200` (admin role).
  - `GET /api/auth/token` without cookie → `401`.
  - `GET /api/auth/token` with BetterAuth cookie through the Next proxy → `200` with JWT.
  - `GET http://localhost:5000/api/admin/users` with `Authorization: Bearer <jwt>` → `200` with users array.
  - Same admin endpoint without token → `401`; admin token on `/api/operator/stats` → `403`.
  - `POST /api/auth/sign-out` → `200`; temporary user/account/session records cleaned up and DB counts verified unchanged; tokens/cookies/secrets not logged.

### 18. Production JWT Exchange Root Cause: Direct Server-Side BetterAuth Verification (2026-12-24)
**Status: completed and tested. Supersedes the token-exchange path in section 17.**

#### Root cause
- Section 17 fixed browser → backend cookie delivery with the same-origin Next proxy, but Express `issueToken` still validated the session by making a server-to-server `GET ${FRONTEND_URL}/api/auth/get-session` request with the forwarded cookie.
- In production that callback is fragile: it depends on the backend's `FRONTEND_URL` matching the deployed Vercel domain/protocol and being reachable without redirects or deployment protection stripping the forwarded cookie. Any failure or missing-user response was mapped to `401 {"success":false,"message":"Please login first."}`, even though the browser's own `get-session` on the Vercel origin returned the valid admin session. That is why the admin login/sidebar worked while `GET /api/admin/users` and other protected APIs returned 401.
- The local environment masked the loopback failure because `FRONTEND_URL=http://localhost:3000` was directly reachable with the cookie intact.

#### Fix
- `src/middlewares/auth.middleware.js`: `getSessionUser` now verifies the BetterAuth cookie locally using a cached server-side `betterAuth` instance (`better-auth` + `better-auth/adapters/mongodb`) bound to the existing Mongoose `MongoClient`, the shared database (`DB_NAME`), the shared `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL`/`FRONTEND_URL` as `baseURL`. No HTTP callback to the frontend and no secrets/tokens logged.
- `src/modules/user/user.controller.js`: `issueToken` now delegates session resolution to `getSessionUser(req)`, then looks up the live user by email and signs the JWT exactly as before. Status codes/messages and response shape are unchanged.
- The same-origin Next `/api/auth/token` proxy, client JWT caching/`Authorization: Bearer` handling, and Express `verifyToken`/role middlewares are unchanged. No unrelated backend or frontend features were modified.

#### Tests
- End-to-end local HTTP test (Next production server on `:3000` + Express on `:5000` + MongoDB Atlas) with a temporary BetterAuth account promoted to `admin`:
  - Sign-up/sign-in → `200` with admin role.
  - `GET /api/auth/token` via the Next same-origin proxy with the session cookie → `200` with JWT.
  - Invalid cookie → `401` with `"Please login first."`.
  - `GET :5000/api/admin/users` with `Authorization: Bearer <jwt>` → `200` with users array.
  - Admin endpoint without token → `401`; admin token on `/api/operator/stats` → `403`.
  - Sign-out → `200`; temporary user/account/session records cleaned up and DB baseline verified (no QA users left).
- Offline-callback proof: with `FRONTEND_URL` overridden to an unreachable host, `getSessionUser` still resolved the valid BetterAuth session directly from the cookie + MongoDB and rejected an invalid cookie. Confirms token exchange no longer depends on Express being able to reach the frontend URL.
- Existing local backend/Next servers picked up the change and returned `200`; no tokens, cookies, or secrets were logged.

### 19. Production BetterAuth Secure Cookie Fix for Vercel (2026-12-24)
**Status: completed and tested.**

#### Root cause
- Express `getServerAuth()` built its BetterAuth `baseURL` from `server/.env` `BETTER_AUTH_URL=http://localhost:3000`. BetterAuth derives its cookie security from that URL, so the Express server expected `better-auth.session_token`.
- The deployed HTTPS Vercel frontend sends `__Secure-better-auth.session_token`. The cookie-name mismatch made Express treat every production BetterAuth session as missing, so `/api/auth/token` returned `401 {"success":false,"message":"Please login first."}` and protected APIs failed with `"Unauthorized. Please login first."`.
- Localhost hid the bug because both sides used HTTP and the non-secure cookie name.
- `getSessionUser()` also caught every error and returned `null`, turning configuration/database failures into a misleading `401 Please login first.`

#### Fix
- `src/middlewares/auth.middleware.js`:
  - Added `resolveBetterAuthConfig()`: in production it prefers a public HTTPS `BETTER_AUTH_URL`/`FRONTEND_URL` origin and always enables `advanced.useSecureCookies`, matching the Vercel HTTPS frontend. In development it keeps non-secure HTTP cookies for localhost. A stale localhost `BETTER_AUTH_URL` in production logs a warning but still uses secure cookies.
  - `getServerAuth()` now passes `advanced: { useSecureCookies }` to BetterAuth, validates that MongoDB and `BETTER_AUTH_SECRET` are configured (throwing `AuthConfigurationError` otherwise), uses the same trimmed `DB_NAME` default (`krishi-haat`) as the Mongoose connection, and keys the cached instance by client + baseURL + secure-cookie mode.
  - `getSessionUser()` no longer swallows errors. Missing/invalid sessions still resolve to `null` (401), while configuration errors throw and other verification failures are logged (name/message only, no cookies or secrets) and propagated instead of being converted to `null`.
- `README.md`: documented the production BetterAuth env checklist (public HTTPS `BETTER_AUTH_URL` on both deployments, identical `BETTER_AUTH_SECRET`, same `MONGODB_URI`/`DB_NAME`, secure cookie behavior).

#### Configuration consistency check
- `BETTER_AUTH_SECRET` is identical in `server/.env` and `web/.env.local`.
- `MONGODB_URI` is identical in both env files; `DB_NAME=krishi-haat` in both, matching backend `config/db.js`, frontend `lib/mongodb.ts` and Express `getServerAuth`.

#### Tests
- `node --check src/middlewares/auth.middleware.js` passes.
- Config resolution checks: dev localhost → `useSecureCookies: false`; production HTTPS origin → `useSecureCookies: true`; production stale localhost with public `FRONTEND_URL` → uses public HTTPS origin + secure cookies; production with only localhost values → warns and still uses secure cookies.
- Temporary BetterAuth account test (cleaned up afterwards): localhost dev cookie verified through `getSessionUser`; production mode accepted the same session token under `__Secure-better-auth.session_token`, rejected it under the non-secure cookie name, and still accepted it with a stale production localhost `BETTER_AUTH_URL`; missing `BETTER_AUTH_SECRET` threw `AuthConfigurationError` instead of returning `null`.
- Invalid cookie returns `null`; no secrets, cookies, or tokens logged.
