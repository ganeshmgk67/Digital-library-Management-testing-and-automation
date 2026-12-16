/* books.js - dashboard, book search, and book details (student side) */

function isAvailable(book) {
  return Number(book.available_quantity) > 0;
}

/* ---------- dashboard.html ---------- */
async function initDashboardPage() {
  var user = getUser();
  byId('welcomeUser').textContent = 'Welcome, ' + user.name;

  // Quick search -> opens the books page with the search text
  byId('quickSearchForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var text = byId('searchInput').value.trim();
    window.location.href = 'books.html' + (text ? '?search=' + encodeURIComponent(text) : '');
  });
  byId('myBooksBtn').addEventListener('click', function () {
    window.location.href = 'my-books.html';
  });

  var results = await Promise.all([
    apiRequest('/books', { role: 'user' }),
    apiRequest('/my-books', { role: 'user' })
  ]);
  var booksRes = results[0];
  var myBooksRes = results[1];

  if (booksRes.ok) {
    byId('availableBooksCount').textContent = booksRes.data.filter(isAvailable).length;
  }
  if (myBooksRes.ok) {
    byId('borrowedBooksCount').textContent = myBooksRes.data.length;
  }
  if (!booksRes.ok || !myBooksRes.ok) {
    showMessage(byId('dashboardError'), (booksRes.data.message || myBooksRes.data.message || 'Could not load dashboard data'), 'error');
  }
  byId('dashboardStats').setAttribute('data-loaded', 'true');
}

/* ---------- books.html ---------- */
function renderBookCard(book) {
  var available = isAvailable(book);
  return '' +
    '<article class="book-card" id="book-' + book.id + '" data-book-id="' + book.id + '">' +
      '<h3 class="book-title">' + escapeHtml(book.title) + '</h3>' +
      '<p><span class="field-label">Author</span> <span class="book-author">' + escapeHtml(book.author) + '</span></p>' +
      '<p><span class="field-label">Category</span> <span class="book-category">' + escapeHtml(book.category) + '</span></p>' +
      '<p><span class="field-label">ISBN</span> <span class="book-isbn">' + escapeHtml(book.isbn) + '</span></p>' +
      '<p><span class="field-label">Status</span> <span class="book-availability badge ' + (available ? 'badge-available' : 'badge-unavailable') + '">' +
        (available ? 'Available' : 'Unavailable') + '</span></p>' +
      '<div class="card-actions">' +
        '<button type="button" class="btn btn-outline btn-small view-details-btn" id="viewBtn-' + book.id + '" data-book-id="' + book.id + '">View Details</button>' +
        '<button type="button" class="btn btn-small borrow-btn" id="borrowBtn-' + book.id + '" data-book-id="' + book.id + '">Borrow</button>' +
      '</div>' +
    '</article>';
}

async function loadBooks(search) {
  var list = byId('bookList');
  var errorBox = byId('searchMessage');
  hideMessage(errorBox);

  var path = '/books' + (search ? '?search=' + encodeURIComponent(search) : '');
  var res = await apiRequest(path, { role: 'user' });

  if (!res.ok) {
    list.innerHTML = '';
    showMessage(errorBox, res.data.message || 'Could not load books', 'error');
    return;
  }
  if (res.data.length === 0) {
    list.innerHTML = '<p class="empty-state" id="noBooksMessage">No books found</p>';
  } else {
    list.innerHTML = res.data.map(renderBookCard).join('');
  }
  byId('resultCount').textContent = res.data.length + (res.data.length === 1 ? ' book' : ' books');
  list.setAttribute('data-loaded', 'true');
}

function initBooksPage() {
  var input = byId('bookSearch');
  var params = new URLSearchParams(window.location.search);
  input.value = params.get('search') || '';

  byId('bookSearchForm').addEventListener('submit', function (event) {
    event.preventDefault();
    loadBooks(input.value.trim());
  });

  // One click handler for all buttons inside the list
  byId('bookList').addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    var bookId = button.getAttribute('data-book-id');
    if (button.classList.contains('view-details-btn')) {
      window.location.href = 'book-details.html?id=' + bookId;
    } else if (button.classList.contains('borrow-btn')) {
      borrowBook(bookId, function () { return loadBooks(input.value.trim()); }, button);
    }
  });

  loadBooks(input.value.trim());
}

/* ---------- book-details.html ---------- */
async function loadBookDetails(bookId) {
  var res = await apiRequest('/books/' + encodeURIComponent(bookId), { role: 'user' });
  if (!res.ok) {
    byId('bookDetails').hidden = true;
    showMessage(byId('bookError'), res.data.message || 'Book not found', 'error');
    return;
  }
  var book = res.data;
  var available = isAvailable(book);

  byId('bookTitle').textContent = book.title;
  byId('bookAuthor').textContent = book.author;
  byId('bookIsbn').textContent = book.isbn;
  byId('bookCategory').textContent = book.category;
  byId('bookDescription').textContent = book.description || '-';
  byId('bookYear').textContent = book.published_year;

  var availability = byId('bookAvailability');
  availability.textContent = available ? 'Available' : 'Unavailable';
  availability.className = 'badge ' + (available ? 'badge-available' : 'badge-unavailable');

  byId('borrowBtn').disabled = !available;
  byId('unavailableMessage').hidden = available;
  byId('bookDetails').hidden = false;
  byId('bookDetails').setAttribute('data-loaded', 'true');
}

function initBookDetailsPage() {
  var bookId = new URLSearchParams(window.location.search).get('id');
  if (!bookId) {
    byId('bookDetails').hidden = true;
    showMessage(byId('bookError'), 'Book not found', 'error');
    return;
  }
  byId('borrowBtn').addEventListener('click', function () {
    borrowBook(bookId, function () { return loadBookDetails(bookId); }, byId('borrowBtn'));
  });
  loadBookDetails(bookId);
}

/* ---------- start ---------- */
(function startBookPages() {
  if (!SESSION_OK) return;
  var page = document.body.getAttribute('data-page');
  if (page === 'dashboard') initDashboardPage();
  if (page === 'books') initBooksPage();
  if (page === 'book-details') initBookDetailsPage();
})();
