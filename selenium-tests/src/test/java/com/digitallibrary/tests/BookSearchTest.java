package com.digitallibrary.tests;

import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import java.util.List;

/**
 * Book Search module tests (TC011 – TC014, TC030).
 *
 * Covers: search existing book, nonexistent book, search by author,
 * empty search (all books), search by category.
 */
public class BookSearchTest extends BaseTest {

    @BeforeClass
    public void loginAndGoToBooks() {
        userLogin(testEmail, TEST_PASSWORD);
        waitForUrlContains("dashboard.html");
        clickById("navBooks");
        waitForUrlContains("books.html");
        waitForDataLoaded("bookList");
    }

    // ── TC011: Search existing book ──────────────────────────────────────
    @Test(priority = 1)
    public void tc011_searchExistingBook() {
        clearAndType(By.id("bookSearch"), "Clean Code");
        clickById("searchBtn");
        shortPause(1000);

        int count = countElements(".book-card");
        String expected = "1 book displayed";
        String actual = count + " book(s) displayed";
        String status = (count == 1) ? "Pass" : "Fail";

        addTestResult("TC011", "Search", "Search existing book",
                "Search text: Clean Code",
                expected, actual, status);

        Assert.assertEquals(count, 1,
                "Expected exactly 1 result for 'Clean Code'");
    }

    // ── TC012: Search nonexistent book ───────────────────────────────────
    @Test(priority = 2)
    public void tc012_searchNonexistentBook() {
        clearAndType(By.id("bookSearch"), "NonExistentXYZ123");
        clickById("searchBtn");
        shortPause(1000);

        String expected = "No books found";
        String actual;
        try {
            WebElement noBooksMsg = driver.findElement(By.id("noBooksMessage"));
            actual = noBooksMsg.isDisplayed() ? noBooksMsg.getText().trim() : "Blank result";
        } catch (Exception e) {
            actual = "Blank result";
        }
        String status = passOrFail(actual, expected);

        addTestResult("TC012", "Search", "Search nonexistent book",
                "Search text: NonExistentXYZ123",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected 'No books found' message but got: " + actual);
    }

    // ── TC013: Search by author ──────────────────────────────────────────
    @Test(priority = 3)
    public void tc013_searchByAuthor() {
        clearAndType(By.id("bookSearch"), "Robert C. Martin");
        clickById("searchBtn");
        shortPause(1000);

        int count = countElements(".book-card");
        String expected = "1 book displayed";
        String actual = count + " book(s) displayed";
        String status = (count == 1) ? "Pass" : "Fail";

        addTestResult("TC013", "Search", "Search by author",
                "Search text: Robert C. Martin",
                expected, actual, status);

        Assert.assertEquals(count, 1,
                "Expected 1 result for author 'Robert C. Martin'");
    }

    // ── TC014: Empty search shows all books ──────────────────────────────
    @Test(priority = 4)
    public void tc014_emptySearch() {
        clearAndType(By.id("bookSearch"), "");
        clickById("searchBtn");
        shortPause(1000);

        int count = countElements(".book-card");
        String expected = "10 books displayed";
        String actual = count + " book(s) displayed";
        String status = (count == 10) ? "Pass" : "Fail";

        addTestResult("TC014", "Search", "Empty search (show all books)",
                "Search text: (empty)",
                expected, actual, status);

        Assert.assertEquals(count, 10,
                "Empty search should return all 10 seed books");
    }

    // ── TC030: Search by category ────────────────────────────────────────
    @Test(priority = 5)
    public void tc030_searchByCategory() {
        clearAndType(By.id("bookSearch"), "Programming");
        clickById("searchBtn");
        shortPause(1000);

        int count = countElements(".book-card");
        String expected = "3 books displayed";
        String actual = count + " book(s) displayed";
        String status = (count == 3) ? "Pass" : "Fail";

        addTestResult("TC030", "Search", "Search by category",
                "Search text: Programming",
                expected, actual, status);

        Assert.assertEquals(count, 3,
                "Expected 3 results for category 'Programming'");
    }
}
