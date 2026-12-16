# Digital Library Management System

A simple library web application built to be the **System Under Test (SUT)** for a
Software Testing and Automation mini project (Selenium WebDriver + Java + TestNG + Maven + Eclipse + Chrome).

* Frontend: HTML5, CSS3, JavaScript (no frameworks)
* Backend: Node.js + Express.js
* Database: MySQL

---

## 1. What you need installed

| Software | Version | Check with |
|---|---|---|
| Node.js (includes npm) | 18 or newer | `node -v` |
| MySQL Server | 8.x (5.7 also works) | `mysql --version` |
| Google Chrome | latest | - |

Make sure the **MySQL server is running** before you continue.

---

## 2. Setup (exact steps)

### Step 1 - Set your MySQL password

Open `backend/config/config.js` and change the database password to your own MySQL root password:

```js
db: {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',        // <-- put YOUR MySQL password here (leave '' if root has no password)
  database: 'digital_library'
},
```

For hosted MySQL providers that require TLS, set the `DB_SSL` environment variable to `true`.

### Step 2 - Install dependencies

```bash
cd digital-library/backend
npm install
```

### Step 3 - Create the database, tables and seed data

```bash
npm run init-db
```

You should see: `Database "digital_library" created and seed data loaded.`

(Alternative using the MySQL command line: `mysql -u root -p < db/database.sql`)

### Step 4 - Start the application

```bash
npm start
```

You should see:

```
Digital Library is running.
User login  : http://localhost:3000/index.html
Admin login : http://localhost:3000/admin-login.html
```

Open **http://localhost:3000/index.html** in Chrome. Keep the terminal open while testing.

### Resetting the data between test runs

Run this any time (the server can stay running):

```bash
npm run reset-db
```

This drops and recreates all tables and reloads the original seed data.

---

## 3. Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | `user1@gmail.com` | `User@123` |
| Student | `user2@gmail.com` | `User@123` |
| Admin | `admin@library.com` | `Admin@123` |

The admin credentials are defined in `backend/config/config.js` (the server keeps the `admins` table in sync with them on startup).

* `user1` has no books borrowed - use it for the normal borrow/return flow.
* `user2` already holds books 9 and 10 (book 10 is **overdue**).

---

## 4. Seed books

| ID | Title | Author | Category | ISBN | Copies (available) |
|---|---|---|---|---|---|
| 1 | Clean Code | Robert C. Martin | Programming | 9780132350884 | 3 (3) |
| 2 | The Pragmatic Programmer | Andrew Hunt | Programming | 9780135957059 | 2 (2) |
| 3 | Introduction to Algorithms | Thomas H. Cormen | Computer Science | 9780262046305 | 2 (2) |
| 4 | Database System Concepts | Abraham Silberschatz | Databases | 9780078022159 | 4 (4) |
| 5 | Computer Networking: A Top-Down Approach | James F. Kurose | Networking | 9780133594140 | 3 (3) |
| 6 | Operating System Concepts | Abraham Silberschatz | Operating Systems | 9781119800361 | 2 (2) |
| 7 | Software Engineering | Ian Sommerville | Software Engineering | 9780133943030 | 3 (3) |
| 8 | Head First Java | Kathy Sierra | Programming | 9781491910771 | 5 (5) |
| 9 | Artificial Intelligence: A Modern Approach | Stuart Russell | Artificial Intelligence | 9780134610993 | 1 (**0**) |
| 10 | Design Patterns | Erich Gamma | Software Engineering | 9780201633610 | 1 (**0**) |

Books 1-8 are **available**, books 9-10 are **unavailable**.
Useful searches: `Silberschatz` (2 results), `Programming` (3), `Networking` (1), an ISBN (1), `zzzz` (No books found).

Seed borrow records: user2 -> book 9 (Borrowed), user2 -> book 10 (Overdue), user1 -> book 1 (Returned).

---

## 5. Business rules (handy for writing test cases)

* Loan period is **14 days** (`loanDays` in `config.js`).
* A user cannot borrow the same book twice while they still have it.
* Borrow works only when `available_quantity > 0`; borrowing lowers it by 1, returning raises it by 1.
* **Overdue** is calculated: a record that is not returned and whose due date is before today.
* A book that is currently borrowed cannot be deleted. Deleting a book with only returned history is allowed.
* Admin cannot set a quantity lower than the number of copies currently borrowed.
* Dashboard counts: **Available books** = number of book titles with at least one free copy; **Borrowed books (student)** = books that user currently holds; **Borrowed books (admin)** = records not yet returned (Borrowed + Overdue); **Manage Users -> Borrowed Books** = books that user currently holds.
* Search matches title, author, category or ISBN (partial, case-insensitive).
* On the **books list**, the Borrow button stays clickable for unavailable books so you can test the error message. On the **book details** page it is disabled.
* Add/Update book: title, author, ISBN, category, published year and quantity are required (description is optional). Published year must be between 1000 and the current year. Quantity must be a whole number >= 1. ISBN must be unique.
* Registration phone number: 7-15 characters, digits, `+`, `-` or spaces.
* Protected pages redirect to the login page when nobody is logged in. Sessions are kept in `localStorage`.

---

## 6. Messages shown on the pages

| Where | Message |
|---|---|
| Login / Admin login (`loginError`, `adminLoginError`) | `Please fill all required fields`, `Invalid email or password` |
| Registration (`registrationMessage`) | `Please fill all required fields`, `Please enter a valid email address`, `Password must be at least 6 characters`, `Password does not match`, `Please enter a valid phone number`, `Email already registered`, `Registration successful. You can now log in.` |
| Book search (`bookList`) | `No books found` |
| Borrow (`borrowMessage`) | `Book borrowed successfully. Due date: YYYY-MM-DD`, `Book is currently unavailable`, `You have already borrowed this book`, `Book not found` |
| Return (`returnMessage`) | `Book returned successfully.` |
| Book details (`bookError`, `unavailableMessage`) | `Book not found`, `Currently Unavailable` |
| Manage books (`bookMessage`) | `Book added successfully.`, `Book updated successfully.`, `Book deleted successfully.`, `Please fill all required fields`, `ISBN already exists`, `Cannot delete a book that is currently borrowed`, `Published year must be a valid year`, `Quantity must be a whole number of at least 1`, `Quantity cannot be less than the number of copies currently borrowed` |

No browser `alert()` boxes are used anywhere - every message is inside the page. Message boxes are hidden (`hidden` attribute) until they have text, so wait for them to be visible.

---

## 7. Element locators (all `By.id` unless noted)

Every page also has a navigation bar. Student pages: `navDashboard`, `navBooks`, `navMyBooks`, `logoutBtn`.
Admin pages: `navAdminDashboard`, `manageBooksLink`, `manageUsersLink`, `borrowRecordsLink`, `adminLogoutBtn`.

### Public pages

| Page | IDs |
|---|---|
| `index.html` | `email`, `password`, `loginBtn`, `registerLink`, `loginError`, `adminLoginLink` |
| `register.html` | `fullName`, `email`, `password`, `confirmPassword`, `phone`, `registerBtn`, `registrationMessage`, `goToLoginLink` (appears after a successful registration), `loginLink` |
| `admin-login.html` | `adminEmail`, `adminPassword`, `adminLoginBtn`, `adminLoginError`, `userLoginLink` |

### Student pages

| Page | IDs |
|---|---|
| `dashboard.html` | `welcomeUser`, `availableBooksCount`, `borrowedBooksCount`, `searchInput`, `searchBtn`, `myBooksBtn`, `logoutBtn`, `dashboardStats` |
| `books.html` | `bookSearch`, `searchBtn`, `bookList`, `resultCount`, `borrowMessage`, `searchMessage`, `noBooksMessage` |
| `book-details.html?id=<n>` | `bookTitle`, `bookAuthor`, `bookIsbn`, `bookCategory`, `bookYear`, `bookDescription`, `bookAvailability`, `borrowBtn`, `borrowMessage`, `unavailableMessage`, `bookError`, `backToBooks` |
| `my-books.html` | `myBooksList`, `returnBtn`, `returnMessage`, `noBorrowedMessage` |

**Book cards on `books.html`** (one per book, predictable from the book ID):
`book-<id>` (the card), and inside it the classes `.book-title`, `.book-author`, `.book-category`, `.book-isbn`, `.book-availability`
plus the buttons `viewBtn-<id>` and `borrowBtn-<id>`. Example: `By.id("borrowBtn-1")`.

**Rows on `my-books.html`**: each row is `record-<recordId>` with the classes `.book-title`, `.borrow-date`, `.due-date`, `.record-status`.
The **first (top) row's** Return button is always `returnBtn`; further rows use `returnBtn-<recordId>` (all Return buttons also have the class `.return-btn`).
IDs stay unique on the page.

### Admin pages

| Page | IDs |
|---|---|
| `admin-dashboard.html` | `totalBooks`, `availableBooks`, `borrowedBooks`, `totalUsers`, `totalRecords`, `adminStats` |
| `manage-books.html` | Form: `title`, `author`, `isbn`, `category`, `description`, `publishedYear`, `quantity`, `addBookBtn`, `updateBookBtn`, `cancelEditBtn`, `formTitle`, `bookMessage`<br>Search: `adminSearch`, `adminSearchBtn`<br>Table: `booksTable`, `booksTableBody`; rows `book-row-<id>` with `.book-title`, `.book-author`, `.book-isbn`, `.book-category`, `.book-year`, `.book-quantity`, `.book-available`; buttons `editBtn-<id>`, `deleteBtn-<id>`<br>Delete confirmation panel: `deleteConfirm`, `deleteConfirmText`, `confirmDeleteBtn`, `cancelDeleteBtn` |
| `manage-users.html` | `usersTable`, `usersTableBody`; rows `user-row-<id>` with `.user-name`, `.user-email`, `.user-phone`, `.user-registered`, `.user-borrowed` |
| `borrow-records.html` | `recordsTable`, `recordsTableBody`; rows `record-row-<id>` with `.record-user`, `.record-book`, `.record-borrow-date`, `.record-due-date`, `.record-return-date`, `.record-status` |

**Editing a book:** click `editBtn-<id>` -> the same form is filled and switches to update mode (`updateBookBtn` visible, `addBookBtn` hidden). Change the fields and click `updateBookBtn`.

**Deleting a book:** click `deleteBtn-<id>` -> an in-page confirmation panel appears (no browser popup) -> click `confirmDeleteBtn` (or `cancelDeleteBtn`).

---

## 8. Selenium tips

* Base URL: `http://localhost:3000/` - all pages have stable URLs (`/index.html`, `/dashboard.html`, ...).
* Data is loaded by JavaScript after the page opens. Use `WebDriverWait`. These containers get the attribute `data-loaded="true"` when their data has arrived:
  `dashboardStats`, `bookList`, `bookDetails`, `myBooksList`, `adminStats`, `booksTableBody`, `usersTableBody`, `recordsTableBody`.
  Example: `By.cssSelector("#bookList[data-loaded='true']")`.
* Use a fresh email for each registration test (e.g. add a timestamp) or run `npm run reset-db` before the suite.
* Chrome sessions start empty, so every test begins logged out.
* Selenium 4.6+ downloads the matching ChromeDriver automatically (Selenium Manager) - no manual driver setup needed.

---

## 9. REST API

Base: `http://localhost:3000/api`. Responses are JSON. Logged-in calls send `Authorization: Bearer <token>` (the token comes from the login response).

| Method | Endpoint | Who | Notes |
|---|---|---|---|
| POST | `/register` | public | body: `name`, `email`, `password`, `confirmPassword`, `phone` |
| POST | `/login` | public | body: `email`, `password` -> `{ token, user }` |
| POST | `/admin/login` | public | body: `email`, `password` -> `{ token, admin }` |
| GET | `/books?search=text` | public | search title / author / category / ISBN |
| GET | `/books/:id` | public | 404 `Book not found` |
| POST | `/books` | admin | body: `title`, `author`, `isbn`, `category`, `description`, `publishedYear`, `quantity` |
| PUT | `/books/:id` | admin | same body as POST |
| DELETE | `/books/:id` | admin | |
| POST | `/borrow` | student | body: `bookId` |
| GET | `/my-books` | student | books the user currently has |
| POST | `/return/:id` | student | `:id` = **borrow record id** |
| GET | `/users` | admin | |
| GET | `/borrow-records` | admin | status is `Borrowed`, `Returned` or `Overdue` |

Status codes: `400` validation error, `401` not logged in, `403` wrong role, `404` not found, `409` duplicate (email / ISBN / already borrowed).

---

## 10. Project structure

```
digital-library/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── db/            database.sql, init-db.js
│   ├── routes/        authRoutes, bookRoutes, borrowRoutes, adminRoutes
│   ├── controllers/   authController, bookController, borrowController, adminController
│   └── config/        config.js, db.js, auth.js, helpers.js
├── frontend/
│   ├── *.html         (11 pages)
│   ├── css/style.css
│   └── js/            auth.js, books.js, borrow.js, admin.js
└── README.md
```

Passwords are stored as SHA-256 hashes - fine for a demo, not for production.

---

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| `Access denied for user 'root'` | Wrong password in `backend/config/config.js` |
| `ECONNREFUSED` / cannot connect | MySQL server is not running |
| `Unknown database` / `table doesn't exist` | Run `npm run init-db` |
| Port 3000 already in use | Set another port: `PORT=3001 npm start` (Windows PowerShell: `$env:PORT=3001; npm start`) |
| MySQL 8 error `ER_NOT_SUPPORTED_AUTH_MODE` | Use `mysql2` (already in package.json) - run `npm install` again |
| Page keeps returning to the login page | You are not logged in (or the token expired after 8 hours) - log in again |
