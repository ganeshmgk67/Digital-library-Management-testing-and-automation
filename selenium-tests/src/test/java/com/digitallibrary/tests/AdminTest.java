package com.digitallibrary.tests;

import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

/**
 * Admin module tests (TC020 – TC026).
 *
 * Covers: admin login, add book, update book, delete book,
 * search book, view users, view borrow records.
 */
public class AdminTest extends BaseTest {

    @BeforeClass
    public void loginAsAdmin() {
        adminLogin();
        waitForUrlContains("admin-dashboard.html");
    }

    // ── TC020: Admin login ───────────────────────────────────────────────
    @Test(priority = 1)
    public void tc020_adminLogin() {
        String expected = BASE_URL + "/admin-dashboard.html";
        String actual = driver.getCurrentUrl();
        String status = actual.contains("admin-dashboard.html") ? "Pass" : "Fail";

        addTestResult("TC020", "Admin", "Admin login",
                "Email=admin@library.com",
                expected, actual, status);

        Assert.assertTrue(actual.contains("admin-dashboard.html"),
                "Should be on admin dashboard but URL is: " + actual);
    }

    // ── TC021: Add new book ──────────────────────────────────────────────
    @Test(priority = 2)
    public void tc021_addBook() {
        clickById("manageBooksLink");
        waitForUrlContains("manage-books.html");
        waitForDataLoaded("booksTableBody");

        clearAndType(By.id("title"), "Selenium Test Book");
        clearAndType(By.id("author"), "Test Author");
        clearAndType(By.id("isbn"), "978" + timestamp);
        clearAndType(By.id("category"), "Testing");
        clearAndType(By.id("description"), "A book added by Selenium tests");
        clearAndType(By.id("publishedYear"), "2024");
        clearAndType(By.id("quantity"), "5");
        clickById("addBookBtn");

        String expected = "Book added successfully.";
        String actual = getTextById("bookMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC021", "Admin", "Add new book",
                "Title=Selenium Test Book",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected add-book success but got: " + actual);
    }

    // ── TC022: Update book ───────────────────────────────────────────────
    @Test(priority = 3)
    public void tc022_updateBook() {
        // Search for the book we just added
        clearAndType(By.id("adminSearch"), "Selenium Test Book");
        clickById("adminSearchBtn");
        shortPause(1000);

        // Click Edit on the first result
        WebElement editBtn = driver.findElement(
                By.cssSelector("button[id^='editBtn-']"));
        editBtn.click();
        shortPause(500);

        // Modify the quantity
        clearAndType(By.id("quantity"), "10");
        clickById("updateBookBtn");

        String expected = "Book updated successfully.";
        String actual = getTextById("bookMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC022", "Admin", "Update book",
                "Change quantity to 10",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected update-book success but got: " + actual);
    }

    // ── TC023: Delete book ───────────────────────────────────────────────
    @Test(priority = 4)
    public void tc023_deleteBook() {
        // Search for the test book again
        clearAndType(By.id("adminSearch"), "Selenium Test Book");
        clickById("adminSearchBtn");
        shortPause(1000);

        // Click Delete on the first result
        WebElement deleteBtn = driver.findElement(
                By.cssSelector("button[id^='deleteBtn-']"));
        deleteBtn.click();
        shortPause(500);

        // Confirm deletion in the in-page confirmation panel
        clickById("confirmDeleteBtn");

        String expected = "Book deleted successfully.";
        String actual = getTextById("bookMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC023", "Admin", "Delete book",
                "Delete Selenium Test Book",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected delete-book success but got: " + actual);
    }

    // ── TC024: Search book ───────────────────────────────────────────────
    @Test(priority = 5)
    public void tc024_searchBook() {
        clearAndType(By.id("adminSearch"), "Database System Concepts");
        clickById("adminSearchBtn");
        shortPause(1000);

        int count = countElements("button[id^='editBtn-']");
        String expected = "1 book found";
        String actual = count + " book(s) found";
        String status = (count == 1) ? "Pass" : "Fail";

        addTestResult("TC024", "Admin", "Search book in admin panel",
                "Search: Database System Concepts",
                expected, actual, status);

        Assert.assertEquals(count, 1,
                "Expected 1 result for 'Database System Concepts'");
    }

    // ── TC025: View users ────────────────────────────────────────────────
    @Test(priority = 6)
    public void tc025_viewUsers() {
        clickById("manageUsersLink");
        waitForUrlContains("manage-users.html");
        waitForDataLoaded("usersTableBody");

        int count = countElements("tr[id^='user-row-']");
        String expected = "At least 2 users displayed";
        String actual = count + " user(s) displayed";
        String status = (count >= 2) ? "Pass" : "Fail";

        addTestResult("TC025", "Admin", "View users",
                "Navigate to Manage Users",
                expected, actual, status);

        Assert.assertTrue(count >= 2,
                "Expected at least 2 users but found " + count);
    }

    // ── TC026: View borrow records ───────────────────────────────────────
    @Test(priority = 7)
    public void tc026_viewBorrowRecords() {
        clickById("borrowRecordsLink");
        waitForUrlContains("borrow-records.html");
        waitForDataLoaded("recordsTableBody");

        int count = countElements("tr[id^='record-row-']");
        String expected = "At least 2 borrow records displayed";
        String actual = count + " record(s) displayed";
        String status = (count >= 2) ? "Pass" : "Fail";

        addTestResult("TC026", "Admin", "View borrowing records",
                "Navigate to Borrow Records",
                expected, actual, status);

        Assert.assertTrue(count >= 2,
                "Expected at least 2 records but found " + count);
    }
}
