# Travlr Getaways

A full stack travel booking application built for SNHU CS 465 Full Stack Development I. It uses the MEAN stack (MongoDB, Express, Angular, Node.js) and serves two audiences: travelers browse trips on a server-rendered public website, and administrators manage the trip catalog in an Angular single-page application (SPA) protected by a JSON Web Token (JWT) login.

## What is in the repository

| Folder | Role | Technology |
|---|---|---|
| `app_server` | Customer-facing website: routes, controllers, Handlebars views and partials | Express, Handlebars |
| `app_api` | REST API, Mongoose models, Passport login strategy, JWT middleware | Express, Mongoose, Passport, jsonwebtoken |
| `app_admin` | Administrator SPA: components, services, route guard, HTTP interceptor, unit tests | Angular 21, TypeScript, Vitest |
| `public` | Original static HTML pages, CSS, and images | HTML, CSS |
| `data/trips.json` | Seed data for the `trips` collection | JSON |

### API endpoints

| Method | URL | Purpose | Access |
|---|---|---|---|
| GET | `/api/trips` | List all trips | Public |
| GET | `/api/trips/:tripCode` | Get one trip | Public |
| POST | `/api/trips` | Add a trip | JWT required |
| PUT | `/api/trips/:tripCode` | Update a trip | JWT required |
| DELETE | `/api/trips/:tripCode` | Delete a trip | JWT required |
| POST | `/api/register` | Create an administrator, returns a JWT | Public |
| POST | `/api/login` | Log in, returns a JWT that expires in one hour | Public |

## Running locally

Requires Node.js and a MongoDB server running on the local machine.

1. In the project root, create a file named `.env` containing `JWT_SECRET=<YOUR_SECRET>`. The file is listed in `.gitignore`, so the secret never reaches GitHub.
2. Start the customer site and API at `http://localhost:3000` (the trips page is `/travel`):

   ```bash
   npm install
   node app_api/models/seed.js
   npm start
   ```

   The seed script resets the `trips` collection to the contents of `data/trips.json`.

3. In a second terminal, start the admin SPA at `http://localhost:4200`:

   ```bash
   cd app_admin
   npm install
   npm start
   ```

   To run the 52 Vitest unit tests, run `npm test` in the `app_admin` folder.

4. Create the first administrator by sending `POST /api/register` with a name, email, and password (for example, from Postman), then log in through the SPA.

## Branch history

Each module was built on its own branch. `main` holds the final version.

| Branch | Work completed |
|---|---|
| `module1` | Express scaffold serving the static HTML site |
| `module2` | MVC refactor into routes, controllers, and Handlebars views with shared partials |
| `module3` | Trip listing rendered from JSON data with a Handlebars loop |
| `module4` | MongoDB and Mongoose models, database seeding |
| `module5` | REST API GET endpoints; customer site reads trips from the API |
| `module6` | Angular admin SPA; POST, PUT, and DELETE endpoints |
| `module7` | Passport login, PBKDF2 password hashing, JWT-protected routes, route guard, and interceptor |
| `module8` | This README and course reflection |

## Known limitations and next steps

- The API authenticates administrators but does not yet authorize by role, and `/api/register` is open so the first administrator can be created. Before production, registration should require an existing administrator's token and each user should carry a role that the middleware checks.
- Passwords use the Full Stack Guide's 1,000 PBKDF2 iterations. OWASP currently recommends 220,000 for PBKDF2-HMAC-SHA512 (OWASP Foundation, n.d.).
- The API should be served only over HTTPS, and serving the built SPA from Express would put both apps on one origin and remove the need for CORS.
- Customer accounts, search by location and price, and reservations are designed in the Software Design Document but not yet built.

## Course reflection

### Architecture

**Comparing the frontends.** The project used three kinds of frontend. It began as static Express HTML: hand-written pages in `public` served as files, with every trip typed into the markup. Next came server-side rendering with Express and Handlebars. JavaScript controllers in `app_server` gather the data, and Handlebars merges it into `travel.hbs` and its shared header and footer partials. The browser still receives a complete HTML page, but the content now comes from data instead of hard-coded markup. Finally, the admin side is an Angular SPA. The browser loads one shell page, and from then on Angular components request JSON from the API and redraw only the part of the screen that changed.

Each approach has trade-offs. Server-rendered pages load quickly on the first visit, need little client-side code, and are easy for search engines to index, which suits a public marketing site (Holmes & Harber, 2019). The SPA feels like a desktop application once it loads: forms validate instantly, screens change without a reload, and a deleted trip's card disappears on the spot. In exchange it has a heavier first load, needs its own build tools and development server, and requires CORS headers so the SPA on port 4200 can call the API on port 3000. Running both over one API let each do what it does best.

**Why MongoDB.** The backend uses MongoDB because its document model matches the way data already moves through a MEAN application. A trip is stored as a document with the same field names the API returns as JSON and the Angular `Trip` model expects, so no layer has to translate rows and columns into objects. The seed script loads `trips.json` directly into the collection with `insertMany`. The flexible schema also fits where Travlr is headed: the class diagram calls for cruises, flights, and hotels that share some fields and add their own, and documents can hold those differences without restructuring a table for every new field. Because MongoDB does not enforce structure by itself, Mongoose schemas supply it, with required fields on trips and a unique index on user email. MongoDB also scales horizontally across servers, which suits a travel site that can see traffic spikes during a promotion.

### Functionality

**JSON and JavaScript.** JavaScript is a programming language. JSON (JavaScript Object Notation) is a text format for exchanging data. It borrows JavaScript's object syntax but is stricter and language-independent: keys and strings must use double quotes, and it cannot hold functions, comments, `undefined`, or dates. Because it is plain text, any client or server can read it.

JSON is the contract that ties the frontend and backend together. Mongoose returns documents, and Express `res.json()` turns them into JSON text. On the receiving end, Angular's `HttpClient` parses that text into objects described by the `Trip` interface, and the Express travel controller parses it with `fetch` before Handlebars renders the page. In the other direction, the SPA sends JSON request bodies that `express.json()` parses into `req.body`. Even the login token is JSON: a JWT's header and payload are base64url-encoded JSON objects. The format's limits showed up in practice. A trip's start date crosses the wire as an ISO string such as `2026-11-01T00:00:00.000Z`, which an HTML date field will not accept, so the edit form converts it to `yyyy-MM-dd` before displaying it.

**Refactoring for functionality and efficiency.**

- Module 2 split the static pages into MVC routes, controllers, and views, and moved the repeated header and footer into Handlebars partials, so a navigation change is made in one place.
- Module 3 replaced the hard-coded trip list in `travel.hbs` with one `{{#each trips}}` loop, so adding a trip became a data change instead of an HTML edit.
- Modules 4 and 5 moved the data into MongoDB and switched the travel controller from reading `trips.json` off the disk to calling `/api/trips`, giving the customer site and the SPA a single source of truth.
- I updated the Full Stack Guide's code for current package versions (Southern New Hampshire University, n.d.). Mongoose 7 and later no longer accept callbacks, so database calls and shutdown use `async` and `await`. Updates return the updated record with `returnDocument: 'after'`, and a lookup for a missing trip code now returns a 404 instead of an empty list with a 200.
- In Angular, the trip listing started from a static `trips.ts` file and was refactored to pull from `TripDataService`, the one class that makes HTTP calls. In Module 7, a shared `handleAuthAPICall` helper serves both login and register, the JWT interceptor attaches the token to every request so no service method has to, and one route guard protects both the add and edit pages.

**Reusable UI components.** One `trip-card` component renders every trip in the list. It receives its trip through an `@Input` and reports a deletion to the parent listing through an `@Output` event. Reusable components bring consistency, since every trip looks and behaves the same. They reduce code, since a change to the card's layout or buttons is made once. They are easier to test, since each component has its own spec file and runs in isolation against mock data. And they speed up development: the edit form was built from the add form. The Handlebars partials give the server-rendered site the same benefits.

### Testing

**Methods and endpoints.** An endpoint is the combination of a URL and an HTTP method. `/api/trips/:tripCode` is one URL but three endpoints: GET reads a trip, PUT updates it, and DELETE removes it. Each endpoint needs tests for its success response and its failure responses, because the API returns a status code and a JSON message in every case: 200 or 201 for success, 400 for missing fields, 401 for bad credentials or tokens, 404 when a trip code does not match, 409 for a duplicate email, and 500 for a database error.

I tested in layers from the database outward, so a failure would point to one layer: Postman against the API first, then the SPA in the browser, then automated unit tests.

**Testing with security.** Security made every test more involved. Write requests need a token, so a test run starts by registering or logging in, saving the returned JWT, and sending it as `Authorization: Bearer <token>`. Tokens expire after an hour, so a saved token goes stale during a long session. Security also doubles the test cases, because the failure paths matter as much as the success paths. My Postman collection has twelve requests: a good password, a wrong password, a missing password, a public GET with no token, POST, PUT, and DELETE each sent without a token and with a valid one, and a PUT with a tampered token (one character changed). Every protected route had to return 401 and leave the data unchanged until a valid token was presented.

Two points shaped my understanding. First, client-side security is not enforcement. Hiding the Add, Edit, and Delete buttons and guarding the routes improves the experience, but anyone can call the API directly, so the real test is whether the Express middleware rejects the request. Second, the test tool matters. Postman does not enforce CORS, but the browser does, so a request that passes in Postman can still fail in the SPA. That is why the CORS headers in `app.js` explicitly allow the `Authorization` header. For automated coverage, 52 Vitest unit tests use mock tokens from `testing/mock-jwt.ts` (unsigned, since only the server knows the secret) to confirm that the interceptor, route guard, and authentication service handle valid, expired, and malformed tokens. All 52 pass. Testing also caught real defects in the guide's code: the token middleware continued to the controller after a failed check, the client-side token decoder failed on base64url characters, and the interceptor never recognized the login URL.

### Reflection

My long-term goal is a remote career in healthcare AI and informatics, built on twenty years in biomedical equipment and healthcare technology management. This course gave me a piece I was missing: the ability to build a complete, secured web application from the database to the browser, not only support one. I can now design a REST API, model data in MongoDB with Mongoose, build an Angular SPA with components, services, routing, and an HTTP interceptor, and secure it with Passport, salted PBKDF2 password hashing, and JWTs, checked against OWASP guidance. I also practiced testing at several levels with Postman and Vitest, and kept a branch-per-module Git history.

These skills carry straight into healthcare IT. HL7 FHIR, a widely adopted standard for exchanging health data, is a RESTful API that reads, creates, updates, and deletes resources with the same GET, POST, PUT, and DELETE methods used here and supports JSON (HL7 International, n.d.-a). SMART on FHIR apps present their access token as a Bearer token in the `Authorization` header, the same pattern as this project's JWTs (HL7 International, n.d.-b). That makes Travlr a working foundation for my clinical terminology tool and other health data projects.

Two habits from this course matter as much as the code. The Full Stack Guide was written for older versions of Angular and Mongoose, so I had to read release changes and adapt the code instead of copying it, which is what maintaining real systems requires. And years of Joint Commission, DNV, and FDA surveys taught me that a control only counts when there is evidence it works. The 401 tests are the software version of that. A documented, tested full stack application in my portfolio makes me a stronger candidate for health IT, informatics, and software engineering roles.

## AI acknowledgment

I used Claude (Anthropic) to help organize and draft this README from my project code, Software Design Document, and test results. I reviewed and edited it to reflect my own work.

## References

Anthropic. (2026). *Claude* (Oct 18 version) [Large language model]. https://claude.ai

HL7 International. (n.d.-a). *RESTful API*. FHIR. https://hl7.org/fhir/http.html

HL7 International. (n.d.-b). *SMART App Launch: App launch*. https://hl7.org/fhir/smart-app-launch/app-launch.html

Holmes, S., & Harber, C. (2019). *Getting MEAN with Mongo, Express, Angular, and Node* (2nd ed.). Manning Publications.

OWASP Foundation. (n.d.). *Password storage cheat sheet*. OWASP Cheat Sheet Series. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

Southern New Hampshire University. (n.d.). *CS 465 full stack guide* [Course document]. Brightspace.
