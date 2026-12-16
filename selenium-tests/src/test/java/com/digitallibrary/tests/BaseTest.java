package com.digitallibrary.tests;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.annotations.AfterSuite;
import org.testng.annotations.BeforeSuite;

import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Base class for every test class in the suite.
 *
 * Responsibilities:
 *   - Launch / quit Chrome (once per suite via @BeforeSuite / @AfterSuite)
 *   - Provide shared helper methods for navigation, waiting, login, logout
 *   - Collect test results and bugs in static lists so that
 *     ExcelReporter / BugReport can write them after the suite finishes
 */
public class BaseTest {

    // ── Shared browser state ──────────────────────────────────────────────
    protected static WebDriver driver;
    protected static WebDriverWait wait;

    // ── Constants ─────────────────────────────────────────────────────────
    protected static final String BASE_URL = "http://localhost:3000";
    protected static final String TEST_PASSWORD = "Test@123";
    protected static final String ADMIN_EMAIL = "admin@library.com";
    protected static final String ADMIN_PASSWORD = "Admin@123";

    // ── Shared test data (set once in @BeforeSuite) ───────────────────────
    protected static String timestamp;
    protected static String testEmail;

    // ── Result collectors ─────────────────────────────────────────────────
    protected static List<Map<String, String>> testResults = new ArrayList<>();
    protected static List<Map<String, String>> bugs = new ArrayList<>();
    protected static int bugCounter = 1;

    // =====================================================================
    //  Suite-level setup / teardown
    // =====================================================================

    @BeforeSuite
    public void setUp() {
        timestamp = String.valueOf(System.currentTimeMillis());
        testEmail = "testuser_" + timestamp + "@gmail.com";

        ChromeOptions options = new ChromeOptions();
        // Uncomment the next line for headless execution:
        // options.addArguments("--headless=new");
        options.addArguments("--start-maximized");
        options.addArguments("--disable-notifications");

        // Selenium 4.6+ auto-downloads the matching ChromeDriver via Selenium Manager
        driver = new ChromeDriver(options);
        wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        System.out.println("=== Digital Library Selenium Test Suite ===");
        System.out.println("Browser launched.  Test email: " + testEmail);
    }

    @AfterSuite
    public void tearDown() {
        // Generate Excel reports before closing the browser
        ExcelReporter.generate(testResults);
        BugReport.generate(bugs);

        System.out.println("\nTotal test cases : " + testResults.size());
        System.out.println("Total bugs found : " + bugs.size());

        if (driver != null) {
            driver.quit();
        }
    }

    // =====================================================================
    //  Navigation helpers
    // =====================================================================

    /** Navigate to a page relative to BASE_URL, e.g. "index.html". */
    protected void navigateTo(String page) {
        driver.get(BASE_URL + "/" + page);
    }

    // =====================================================================
    //  Waiting helpers
    // =====================================================================

    /** Wait for an element to be visible and return it. */
    protected WebElement waitForVisible(By locator) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(locator));
    }

    /** Wait for an element to be clickable and return it. */
    protected WebElement waitForClickable(By locator) {
        return wait.until(ExpectedConditions.elementToBeClickable(locator));
    }

    /**
     * Wait until the container with the given id has data-loaded="true".
     * This is the recommended approach from the README:
     * {@code By.cssSelector("#bookList[data-loaded='true']")}
     */
    protected void waitForDataLoaded(String elementId) {
        wait.until(ExpectedConditions.presenceOfElementLocated(
                By.cssSelector("#" + elementId + "[data-loaded='true']")));
    }

    /** Wait until the current URL contains the given fragment. */
    protected void waitForUrlContains(String fragment) {
        wait.until(ExpectedConditions.urlContains(fragment));
    }

    /** Small fixed pause — use sparingly, only after search / AJAX calls. */
    protected void shortPause(int millis) {
        try { Thread.sleep(millis); } catch (InterruptedException ignored) { }
    }

    // =====================================================================
    //  Element interaction helpers
    // =====================================================================

    /** Return the trimmed visible text of an element located by id. */
    protected String getTextById(String id) {
        try {
            return waitForVisible(By.id(id)).getText().trim();
        } catch (Exception e) {
            return "";
        }
    }

    /** Clear a field and type new text into it. */
    protected void clearAndType(By locator, String text) {
        WebElement el = driver.findElement(locator);
        el.clear();
        el.sendKeys(text);
    }

    /** Click an element located by id. */
    protected void clickById(String id) {
        waitForClickable(By.id(id)).click();
    }

    /** Count elements matching a CSS selector. */
    protected int countElements(String cssSelector) {
        return driver.findElements(By.cssSelector(cssSelector)).size();
    }

    // =====================================================================
    //  Login / logout helpers
    // =====================================================================

    /** Log in as a student user and wait for the dashboard. */
    protected void userLogin(String email, String password) {
        navigateTo("index.html");
        clearAndType(By.id("email"), email);
        clearAndType(By.id("password"), password);
        clickById("loginBtn");
    }

    /** Click the student logout button and wait for index.html. */
    protected void userLogout() {
        clickById("logoutBtn");
        waitForUrlContains("index.html");
    }

    /** Log in as admin and wait for admin-dashboard.html. */
    protected void adminLogin() {
        navigateTo("admin-login.html");
        clearAndType(By.id("adminEmail"), ADMIN_EMAIL);
        clearAndType(By.id("adminPassword"), ADMIN_PASSWORD);
        clickById("adminLoginBtn");
    }

    // =====================================================================
    //  Test-result recording
    // =====================================================================

    /**
     * Record a test result. If status is "Fail", a bug entry is
     * automatically added as well.
     */
    protected void addTestResult(String tcId, String module, String scenario,
                                 String testData, String expected, String actual,
                                 String status) {

        Map<String, String> result = new LinkedHashMap<>();
        result.put("Test Case ID", tcId);
        result.put("Module", module);
        result.put("Test Scenario", scenario);
        result.put("Test Data", testData);
        result.put("Expected Result", expected);
        result.put("Actual Result", actual);
        result.put("Status", status);
        testResults.add(result);

        System.out.printf("  %-6s | %-14s | %-40s | %s%n", tcId, module, scenario, status);

        if ("Fail".equals(status)) {
            Map<String, String> bug = new LinkedHashMap<>();
            bug.put("Bug ID", String.format("BUG-%03d", bugCounter++));
            bug.put("Module", module);
            bug.put("Expected", expected);
            bug.put("Actual", actual);
            bug.put("Severity", "Medium");
            bug.put("Status", "Open");
            bugs.add(bug);
        }
    }

    /** Convenience: determine Pass/Fail by checking if actual contains expected. */
    protected String passOrFail(String actual, String expected) {
        if (actual != null && expected != null
                && actual.toLowerCase().contains(expected.toLowerCase())) {
            return "Pass";
        }
        return "Fail";
    }
}
