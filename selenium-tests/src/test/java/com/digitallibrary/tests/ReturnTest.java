package com.digitallibrary.tests;

import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

/**
 * Return module tests (TC018 – TC019).
 *
 * Covers: return a borrowed book, verify the book becomes available again.
 *
 * Prerequisite: user is still logged in and has book 1 (Clean Code) borrowed
 *               from BorrowTest.
 */
public class ReturnTest extends BaseTest {

    @BeforeClass
    public void goToMyBooks() {
        // Navigate to My Books page
        navigateTo("my-books.html");
        waitForDataLoaded("myBooksList");
    }

    // ── TC018: Return borrowed book ──────────────────────────────────────
    @Test(priority = 1)
    public void tc018_returnBorrowedBook() {
        // The first (top) row's Return button always has id="returnBtn"
        clickById("returnBtn");

        String expected = "Book returned successfully.";
        String actual = getTextById("returnMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC018", "Return", "Return borrowed book",
                "Click Return button for Clean Code",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected return-success message but got: " + actual);
    }

    // ── TC019: Book becomes available again ──────────────────────────────
    @Test(priority = 2)
    public void tc019_bookAvailableAfterReturn() {
        // Navigate to books page, search for Clean Code
        clickById("navBooks");
        waitForUrlContains("books.html");
        waitForDataLoaded("bookList");

        clearAndType(By.id("bookSearch"), "Clean Code");
        clickById("searchBtn");
        shortPause(1000);

        // The book card should show "Available"
        String expected = "Available";
        String actual;
        try {
            WebElement badge = driver.findElement(
                    By.cssSelector("#book-1 .book-availability"));
            actual = badge.getText().trim();
        } catch (Exception e) {
            actual = "Element not found";
        }
        String status = passOrFail(actual, expected);

        addTestResult("TC019", "Return", "Check book availability after return",
                "Book: Clean Code (ID 1)",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Clean Code should be Available after return but got: " + actual);

        // Logout — the Admin tests will log in separately
        userLogout();
    }
}
