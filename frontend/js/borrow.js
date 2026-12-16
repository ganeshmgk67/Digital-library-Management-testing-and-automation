/* borrow.js - borrowing and returning books (student side) */

// Used by books.html and book-details.html.
// onDone() is called after the request so the page can refresh itself.
async function borrowBook(bookId, onDone, button) {
  var messageBox = byId('borrowMessage');
  hideMessage(messageBox);
  if (button) button.disabled = true;

  var res = await apiRequest('/borrow', { method: 'POST', role: 'user', body: { bookId: Number(bookId) } });

  if (res.ok) {
    showMessage(messageBox, res.data.message + ' Due date: ' + res.data.dueDate, 'success');
  } else {
    showMessage(messageBox, res.data.message || 'Could not borrow the book', 'error');
  }
  if (button) button.disabled = false;
  if (onDone) await onDone(res.ok);
}

/* ---------- my-books.html ---------- */
function renderMyBooks(records) {
  var rows = records.map(function (r, index) {
    // The first Return button is always id="returnBtn"; the others get returnBtn-<recordId>
    var buttonId = index === 0 ? 'returnBtn' : 'returnBtn-' + r.id;
    var statusClass = 'badge-' + r.status.toLowerCase();
    return '' +
      '<tr id="record-' + r.id + '" data-record-id="' + r.id + '">' +
        '<td class="book-title">' + escapeHtml(r.title) + '</td>' +
        '<td class="borrow-date">' + formatDate(r.borrow_date) + '</td>' +
        '<td class="due-date">' + formatDate(r.due_date) + '</td>' +
        '<td><span class="record-status badge ' + statusClass + '">' + escapeHtml(r.status) + '</span></td>' +
        '<td><button type="button" class="btn btn-small return-btn" id="' + buttonId + '" data-record-id="' + r.id + '">Return</button></td>' +
      '</tr>';
  }).join('');

  return '<div class="table-wrap"><table>' +
    '<thead><tr><th>Book Title</th><th>Borrow Date</th><th>Due Date</th><th>Status</th><th>Action</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div>';
}

async function loadMyBooks() {
  var list = byId('myBooksList');
  var res = await apiRequest('/my-books', { role: 'user' });

  if (!res.ok) {
    list.innerHTML = '';
    showMessage(byId('returnMessage'), res.data.message || 'Could not load your books', 'error');
    return;
  }
  if (res.data.length === 0) {
    list.innerHTML = '<p class="empty-state" id="noBorrowedMessage">You have not borrowed any books</p>';
  } else {
    list.innerHTML = renderMyBooks(res.data);
  }
  list.setAttribute('data-loaded', 'true');
}

async function returnBook(recordId, button) {
  var messageBox = byId('returnMessage');
  hideMessage(messageBox);
  button.disabled = true;

  var res = await apiRequest('/return/' + encodeURIComponent(recordId), { method: 'POST', role: 'user' });

  if (res.ok) {
    showMessage(messageBox, res.data.message, 'success');
  } else {
    showMessage(messageBox, res.data.message || 'Could not return the book', 'error');
  }
  await loadMyBooks();
}

function initMyBooksPage() {
  byId('myBooksList').addEventListener('click', function (event) {
    var button = event.target.closest('.return-btn');
    if (button) returnBook(button.getAttribute('data-record-id'), button);
  });
  loadMyBooks();
}

(function startBorrowPages() {
  if (!SESSION_OK) return;
  if (document.body.getAttribute('data-page') === 'my-books') initMyBooksPage();
})();
