package com.digitallibrary.tests;

import org.openqa.selenium.By;
import org.testng.Assert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

/**
 * Borrow module tests (TC015 – TC017, TC029).
 *
 * Covers: borrow available book, borrow same book again,
 * check My Books, borrow unavailable book.
 *
 * Prerequisite: user is already logged in (from BookSearchTest).
 */
public class BorrowTest extends BaseTest {

    @BeforeClass
    public void goToBooks() {
        // User should still be logged in from BookSearchTest.
        // Navigate to books page and wait for data to load.
        navigateTo("books.html");
        waitForDataLoaded("bookList");
    }

    // ── TC015: Borrow available book ─────────────────────────────────────
    @Test(priority = 1)
    public void tc015_borrowAvailableBook() {
        // Search for "Clean Code" (book id 1) to isolate it
        clearAndType(By.id("bookSearch"), "Clean Code");
        clickById("searchBtn");
        shortPause(1000);

        // Click the Borrow button on book 1
        clickById("borrowBtn-1");

        String expected = "Book borrowed successfully";
        String actual = getTextById("borrowMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC015", "Borrow", "Borrow available book",
                "Book: Clean Code (ID 1)",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected borrow success but got: " + actual);
    }

    // ── TC016: Borrow the same book again ────────────────────────────────
    @Test(priority = 2)
    public void tc016_borrowSameBookAgain() {
        // Click the Borrow button on the same book 1 again
        clickById("borrowBtn-1");
        shortPause(500);

        String expected = "You have already borrowed this book";
        String actual = getTextById("borrowMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC016", "Borrow", "Borrow same book again",
                "Book: Clean Code (ID 1, already borrowed)",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected already-borrowed error but got: " + actual);
    }

    // ── TC017: Check My Books ────────────────────────────────────────────
    @Test(priority = 3)
    public void tc017_checkMyBooks() {
        clickById("navMyBooks");
        waitForUrlContains("my-books.html");
        waitForDataLoaded("myBooksList");

        int count = countElements(".book-title");
        String expected = "1 borrowed book visible";
        String actual = count + " borrowed book(s) visible";
        String status = (count >= 1) ? "Pass" : "Fail";

        addTestResult("TC017", "Borrow", "Check My Books",
                "Navigate to My Books page",
                expected, actual, status);

        Assert.assertTrue(count >= 1,
                "Expected at least 1 book in My Books but found " + count);
    }

    // ── TC029: Borrow unavailable book ───────────────────────────────────
    @Test(priority = 4)
    public void tc029_borrowUnavailableBook() {
        // Book 9 has available_quantity = 0 (already borrowed by user2)
        // Navigate to books page and try to borrow it
        clickById("navBooks");
        waitForUrlContains("books.html");
        waitForDataLoaded("bookList");

        // Show all books first (empty search)
        clearAndType(By.id("bookSearch"), "");
        clickById("searchBtn");
        shortPause(1000);

        // Borrow button for book 9 is still clickable on books.html (per README)
        clickById("borrowBtn-9");
        shortPause(500);

        String expected = "Book is currently unavailable";
        String actual = getTextById("borrowMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC029", "Borrow", "Borrow unavailable book",
                "Book: Artificial Intelligence (ID 9, qty=0)",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected unavailable error but got: " + actual);
    }
}
