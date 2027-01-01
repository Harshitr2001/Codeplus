# Codeplus

An online course platform. Students pay one monthly subscription to watch every course, faculty publish
courses and video lectures, and an admin decides who may teach.

![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?logo=redux&logoColor=white)
![Chakra UI](https://img.shields.io/badge/Chakra_UI-3-319795?logo=chakraui&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20.19+-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-subscriptions-0C2451?logo=razorpay&logoColor=white)

![Home page](screenshots/home.png)

## Features

**Students**

- Browse courses, search by title and filter by category
- Sign up with email verification, log in and reset a forgotten password
- Subscribe through Razorpay, then watch every lecture
- Cancel at any time, with a full refund inside the refund window
- Keep a playlist, edit the profile and picture, and request a new course

**Faculty**

- Create courses with a poster, and add or delete video lectures
- See the views and revenue of their own courses
- See a dashboard with views, users and subscriptions over the last 12 months

**Admin**

- Accept faculty requests, add faculty directly, change roles and delete accounts
- Manage every course

## Screenshots

| Courses | Lecture player |
| --- | --- |
| ![Courses](screenshots/courses.png) | ![Lecture player](screenshots/lecture.png) |

| Subscription (local test mode) | Profile and playlist |
| --- | --- |
| ![Subscription](screenshots/subscribe.png) | ![Profile](screenshots/profile.png) |

| Faculty: dashboard | Faculty: courses |
| --- | --- |
| ![Dashboard](screenshots/dashboard.png) | ![Manage courses](screenshots/manage-courses.png) |

| Admin: faculty requests |
| --- |
| ![Faculty requests](screenshots/faculty-requests.png) |

| Courses on a phone | Lecture on a phone | Dashboard on a phone |
| --- | --- | --- |
| ![Courses on a phone](screenshots/mobile-courses.png) | ![Lecture on a phone](screenshots/mobile-lecture.png) | ![Dashboard on a phone](screenshots/mobile-dashboard.png) |

## Tech stack

- **Web app:** React 19, Vite, Chakra UI, Redux Toolkit, React Router, Chart.js
- **API:** Node.js, Express 5, Mongoose, Zod for validation, JSON Web Tokens
- **Services:** Razorpay for payments, Cloudinary for uploads, Gmail through Nodemailer for email

## Run it locally

You need Node.js 20.19 or newer, and MongoDB running on `127.0.0.1:27017`. No Razorpay, Cloudinary or
email account is needed: without their keys, payments run in a labelled test mode, uploads are saved in
`backend/uploads` and emails are printed in the API console.

**1. Get the code**

```bash
git clone https://github.com/Harshitr2001/Codeplus.git
cd Codeplus
```

**2. Start the API**

```bash
cd backend
npm install
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # paste as JWT_SECRET in .env
npm run seed      # demo data, replaces everything in the local codeplus database
npm run dev       # http://localhost:4111
```

**3. Start the web app** in a second terminal, from the `Codeplus` folder

```bash
cd frontend
npm install
npm run dev       # http://localhost:4112
```

**4. Open http://localhost:4112** and log in. The password of every demo account is `Codeplus@123`.

| Email | What it shows |
| --- | --- |
| `student@codeplus.test` | A new student, for trying the checkout |
| `subscriber@codeplus.test` | A student with an active subscription and a playlist |
| `faculty@codeplus.test` | Faculty with four courses |
| `mentor@codeplus.test` | A second faculty member |
| `applicant@codeplus.test` | A student waiting to be accepted as faculty |
| `admin@codeplus.test` | The admin |

The seed refuses to run unless `NODE_ENV=development`, the database is local and uploads are local.

## Environment variables

`backend/.env`

| Name | Needed | Purpose |
| --- | --- | --- |
| `NODE_ENV` | Local | `development` turns on the local shortcuts. Missing means `production` |
| `PORT` | Optional | API port, 4111 by default |
| `DB_URL` | Always | MongoDB address |
| `JWT_SECRET` | Always | Signs login tokens, at least 32 characters |
| `FRONTEND_URL` | Always | Web app address, for email links and CORS |
| `REFUND_DAYS` | Optional | Refund window in days, 7 by default |
| `SMTP_EMAIL`, `SMTP_PASSWORD`, `MY_MAIL` | Production | Gmail sender, its app password, and who gets course requests |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Production | Posters, pictures and videos |
| `RAZORPAY_API_KEY`, `RAZORPAY_API_SECRET`, `PLAN_ID` | Production | Razorpay keys and the id of the monthly plan |

The API stops at startup with a clear message when a required value is missing. In production it needs all
three services, so test payments cannot be switched on there.

`frontend/.env` is optional locally

| Name | Needed | Purpose |
| --- | --- | --- |
| `API_PROXY_TARGET` | Optional | Where the development server finds the API, `http://localhost:4111` by default |
| `VITE_API_URL` | Hosted builds | Full API address ending in `/api`, read by `npm run build` |

## Project layout

```text
backend/
  index.js           starts the API
  src/config.js      reads and checks the environment
  src/routes/        addresses, access rules and validation
  src/controllers/   what each request does
  src/services/      payments, uploads, email, accounts and dashboard figures
  src/models/        User, Course, Payment and Stats
  seed/              demo data, generated posters and a sample video
  test/              API tests
frontend/src/
  api/               one file of calls per area, on one shared client
  store/             Redux slices for the session, courses and admin data
  components/        shared building blocks
  pages/             one file per screen, admin screens in pages/admin
```

## How access works

- Lecture videos are never in the public course list. The API gives them only to subscribers, admins and the
  faculty member who owns the course.
- A local video link expires after two hours and also stops working once the subscription ends. New Cloudinary
  videos are stored as authenticated files and need a signed link.
- A subscription becomes active only after the API has checked Razorpay's signature for that user's own
  subscription.
- Changing or resetting a password ends every other session.

The API cannot create an admin. After signing up, set `role` to `admin` on that user in the database.

## Commands

| Folder | Command | What it does |
| --- | --- | --- |
| `backend` | `npm run dev` | Starts the API and restarts it on changes |
| `backend` | `npm start` | Starts the API |
| `backend` | `npm run seed` | Replaces the local data with demo data |
| `backend` | `npm test` | Tests login, roles, lecture access, payments and dashboard figures in `codeplus_test` |
| `backend` | `npm run lint` | Lints the API |
| `frontend` | `npm run dev` | Starts the web app |
| `frontend` | `npm run build` | Builds the web app into `dist` |
| `frontend` | `npm run preview` | Serves the build on port 4112 |
| `frontend` | `npm run lint` | Lints the web app |

## Known limits

- There is no Razorpay webhook. If a later monthly payment fails or the plan ends, the account stays active
  until it is cancelled here.
- Cancelling ends access straight away, also when no refund is due.
- Signed Cloudinary links do not expire, and videos uploaded with the first version keep their public address.
- Login attempts are counted in memory, so the limit is per API process.
