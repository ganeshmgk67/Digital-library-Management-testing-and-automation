/* admin.js - admin login, dashboard, manage books, manage users, borrow records */

/* ---------- admin-login.html ---------- */
function initAdminLoginPage() {
  var form = byId('adminLoginForm');
  var errorBox = byId('adminLoginError');
  var button = byId('adminLoginBtn');

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    hideMessage(errorBox);

    var email = byId('adminEmail').value.trim();
    var password = byId('adminPassword').value;
    if (!email || !password) {
      showMessage(errorBox, 'Please fill all required fields', 'error');
      return;
    }

    button.disabled = true;
    var res = await apiRequest('/admin/login', { method: 'POST', body: { email: email, password: password } });
    button.disabled = false;

    if (!res.ok) {
      showMessage(errorBox, res.data.message || 'Login failed', 'error');
      return;
    }
    localStorage.setItem(ADMIN_KEY, JSON.stringify({
      token: res.data.token,
      id: res.data.admin.id,
      email: res.data.admin.email
    }));
    window.location.href = 'admin-dashboard.html';
  });
}

/* ---------- admin-dashboard.html ---------- */
async function initAdminDashboardPage() {
  var results = await Promise.all([
    apiRequest('/books', { role: 'admin' }),
    apiRequest('/users', { role: 'admin' }),
    apiRequest('/borrow-records', { role: 'admin' })
  ]);
  var books = results[0];
  var users = results[1];
  var records = results[2];

  if (!books.ok || !users.ok || !records.ok) {
    showMessage(byId('adminDashboardError'), 'Could not load dashboard data', 'error');
    return;
  }
  byId('totalBooks').textContent = books.data.length;
  byId('availableBooks').textContent = books.data.filter(function (b) { return Number(b.available_quantity) > 0; }).length;
  byId('borrowedBooks').textContent = records.data.filter(function (r) { return r.status !== 'Returned'; }).length;
  byId('totalUsers').textContent = users.data.length;
  byId('totalRecords').textContent = records.data.length;
  byId('adminStats').setAttribute('data-loaded', 'true');
}

/* ---------- manage-books.html ---------- */
var pendingDeleteId = null;

function renderBookRow(book) {
  var available = Number(book.available_quantity) > 0;
  return '' +
    '<tr id="book-row-' + book.id + '" data-book-id="' + book.id + '">' +
      '<td class="book-title">' + escapeHtml(book.title) + '</td>' +
      '<td class="book-author">' + escapeHtml(book.author) + '</td>' +
      '<td class="book-isbn">' + escapeHtml(book.isbn) + '</td>' +
      '<td class="book-category">' + escapeHtml(book.category) + '</td>' +
      '<td class="book-year">' + escapeHtml(book.published_year) + '</td>' +
      '<td class="book-quantity">' + book.quantity + '</td>' +
      '<td class="book-available"><span class="badge ' + (available ? 'badge-available' : 'badge-unavailable') + '">' + book.available_quantity + '</span></td>' +
      '<td class="actions-cell">' +
        '<button type="button" class="btn btn-outline btn-small edit-btn" id="editBtn-' + book.id + '" data-book-id="' + book.id + '">Edit</button>' +
        '<button type="button" class="btn btn-danger btn-small delete-btn" id="deleteBtn-' + book.id + '" data-book-id="' + book.id + '">Delete</button>' +
      '</td>' +
    '</tr>';
}

async function loadAdminBooks(search) {
  var body = byId('booksTableBody');
  var path = '/books' + (search ? '?search=' + encodeURIComponent(search) : '');
  var res = await apiRequest(path, { role: 'admin' });

  if (!res.ok) {
    body.innerHTML = '';
    showMessage(byId('bookMessage'), res.data.message || 'Could not load books', 'error');
    return;
  }
  if (res.data.length === 0) {
    body.innerHTML = '<tr><td colspan="8" id="noBooksMessage">No books found</td></tr>';
  } else {
    body.innerHTML = res.data.map(renderBookRow).join('');
  }
  body.setAttribute('data-loaded', 'true');
}

function readBookForm() {
  return {
    title: byId('title').value.trim(),
    author: byId('author').value.trim(),
    isbn: byId('isbn').value.trim(),
    category: byId('category').value.trim(),
    description: byId('description').value.trim(),
    publishedYear: byId('publishedYear').value.trim(),
    quantity: byId('quantity').value.trim()
  };
}

function bookFormIsIncomplete(b) {
  return !b.title || !b.author || !b.isbn || !b.category || !b.publishedYear || !b.quantity;
}

// Switch the form between "add" and "edit" mode
function setFormMode(mode) {
  var editing = mode === 'edit';
  byId('formTitle').textContent = editing ? 'Update Book' : 'Add Book';
  byId('addBookBtn').hidden = editing;
  byId('updateBookBtn').hidden = !editing;
  byId('cancelEditBtn').hidden = !editing;
}

function resetBookForm() {
  byId('bookForm').reset();
  byId('bookId').value = '';
  setFormMode('add');
}

function fillBookForm(book) {
  byId('bookId').value = book.id;
  byId('title').value = book.title;
  byId('author').value = book.author;
  byId('isbn').value = book.isbn;
  byId('category').value = book.category;
  byId('description').value = book.description || '';
  byId('publishedYear').value = book.published_year;
  byId('quantity').value = book.quantity;
  setFormMode('edit');
  byId('title').focus();
  byId('bookForm').scrollIntoView();
}

function closeDeleteConfirm() {
  pendingDeleteId = null;
  byId('deleteConfirm').hidden = true;
}

function initManageBooksPage() {
  var messageBox = byId('bookMessage');
  var searchInput = byId('adminSearch');

  // Add a new book
  byId('bookForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    hideMessage(messageBox);
    var editing = byId('bookId').value !== '';
    var book = readBookForm();

    if (bookFormIsIncomplete(book)) {
      showMessage(messageBox, 'Please fill all required fields', 'error');
      return;
    }

    var res;
    if (editing) {
      res = await apiRequest('/books/' + byId('bookId').value, { method: 'PUT', role: 'admin', body: book });
    } else {
      res = await apiRequest('/books', { method: 'POST', role: 'admin', body: book });
    }

    if (!res.ok) {
      showMessage(messageBox, res.data.message || 'Could not save the book', 'error');
      return;
    }
    showMessage(messageBox, res.data.message, 'success');
    resetBookForm();
    loadAdminBooks(searchInput.value.trim());
  });

  byId('cancelEditBtn').addEventListener('click', function () {
    hideMessage(messageBox);
    resetBookForm();
  });

  // Search
  byId('adminSearchForm').addEventListener('submit', function (event) {
    event.preventDefault();
    loadAdminBooks(searchInput.value.trim());
  });

  // Edit / Delete buttons in the table
  byId('booksTableBody').addEventListener('click', async function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    var id = button.getAttribute('data-book-id');

    if (button.classList.contains('edit-btn')) {
      hideMessage(messageBox);
      closeDeleteConfirm();
      var res = await apiRequest('/books/' + id, { role: 'admin' });
      if (res.ok) {
        fillBookForm(res.data);
      } else {
        showMessage(messageBox, res.data.message || 'Book not found', 'error');
      }
    }

    if (button.classList.contains('delete-btn')) {
      hideMessage(messageBox);
      var row = byId('book-row-' + id);
      var title = row ? row.querySelector('.book-title').textContent : 'this book';
      pendingDeleteId = id;
      byId('deleteConfirmText').textContent = 'Are you sure you want to delete "' + title + '"?';
      byId('deleteConfirm').hidden = false;
      byId('deleteConfirm').scrollIntoView();
    }
  });

  // Delete confirmation panel
  byId('confirmDeleteBtn').addEventListener('click', async function () {
    if (!pendingDeleteId) return;
    var id = pendingDeleteId;
    closeDeleteConfirm();
    var res = await apiRequest('/books/' + id, { method: 'DELETE', role: 'admin' });
    if (res.ok) {
      showMessage(messageBox, res.data.message, 'success');
      if (byId('bookId').value === String(id)) resetBookForm();
    } else {
      showMessage(messageBox, res.data.message || 'Could not delete the book', 'error');
    }
    loadAdminBooks(searchInput.value.trim());
  });
  byId('cancelDeleteBtn').addEventListener('click', closeDeleteConfirm);

  loadAdminBooks('');
}

/* ---------- manage-users.html ---------- */
async function initManageUsersPage() {
  var body = byId('usersTableBody');
  var res = await apiRequest('/users', { role: 'admin' });

  if (!res.ok) {
    showMessage(byId('usersMessage'), res.data.message || 'Could not load users', 'error');
    return;
  }
  if (res.data.length === 0) {
    body.innerHTML = '<tr><td colspan="5" id="noUsersMessage">No users found</td></tr>';
  } else {
    body.innerHTML = res.data.map(function (u) {
      return '' +
        '<tr id="user-row-' + u.id + '">' +
          '<td class="user-name">' + escapeHtml(u.name) + '</td>' +
          '<td class="user-email">' + escapeHtml(u.email) + '</td>' +
          '<td class="user-phone">' + escapeHtml(u.phone) + '</td>' +
          '<td class="user-registered">' + formatDate(u.created_at) + '</td>' +
          '<td class="user-borrowed">' + u.borrowed_count + '</td>' +
        '</tr>';
    }).join('');
  }
  body.setAttribute('data-loaded', 'true');
}

/* ---------- borrow-records.html ---------- */
async function initBorrowRecordsPage() {
  var body = byId('recordsTableBody');
  var res = await apiRequest('/borrow-records', { role: 'admin' });

  if (!res.ok) {
    showMessage(byId('recordsMessage'), res.data.message || 'Could not load borrow records', 'error');
    return;
  }
  if (res.data.length === 0) {
    body.innerHTML = '<tr><td colspan="6" id="noRecordsMessage">No borrow records found</td></tr>';
  } else {
    body.innerHTML = res.data.map(function (r) {
      return '' +
        '<tr id="record-row-' + r.id + '">' +
          '<td class="record-user">' + escapeHtml(r.user_name) + '</td>' +
          '<td class="record-book">' + escapeHtml(r.book_title) + '</td>' +
          '<td class="record-borrow-date">' + formatDate(r.borrow_date) + '</td>' +
          '<td class="record-due-date">' + formatDate(r.due_date) + '</td>' +
          '<td class="record-return-date">' + formatDate(r.return_date) + '</td>' +
          '<td><span class="record-status badge badge-' + r.status.toLowerCase() + '">' + escapeHtml(r.status) + '</span></td>' +
        '</tr>';
    }).join('');
  }
  body.setAttribute('data-loaded', 'true');
}

/* ---------- start ---------- */
(function startAdminPages() {
  if (!SESSION_OK) return;
  var page = document.body.getAttribute('data-page');
  if (page === 'admin-login') initAdminLoginPage();
  if (page === 'admin-dashboard') initAdminDashboardPage();
  if (page === 'manage-books') initManageBooksPage();
  if (page === 'manage-users') initManageUsersPage();
  if (page === 'borrow-records') initBorrowRecordsPage();
})();
