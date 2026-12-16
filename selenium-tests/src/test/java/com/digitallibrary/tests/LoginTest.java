package com.digitallibrary.tests;

import org.openqa.selenium.By;
import org.testng.Assert;
import org.testng.annotations.Test;

/**
 * Login module tests (TC006 – TC010).
 *
 * Covers: valid login, invalid email, invalid password,
 * empty fields, logout.
 */
public class LoginTest extends BaseTest {

    // ── TC006: Login with valid credentials ──────────────────────────────
    @Test(priority = 1)
    public void tc006_validLogin() {
        userLogin(testEmail, TEST_PASSWORD);
        waitForUrlContains("dashboard.html");

        String expected = BASE_URL + "/dashboard.html";
        String actual = driver.getCurrentUrl();
        String status = actual.contains("dashboard.html") ? "Pass" : "Fail";

        addTestResult("TC006", "Login", "Login with valid credentials",
                "Email=" + testEmail,
                expected, actual, status);

        Assert.assertTrue(actual.contains("dashboard.html"),
                "Should redirect to dashboard but URL is: " + actual);

        // Logout so the next tests start from a clean state
        userLogout();
    }

    // ── TC007: Login with invalid email ──────────────────────────────────
    @Test(priority = 2)
    public void tc007_invalidEmail() {
        userLogin("nonexistent@gmail.com", TEST_PASSWORD);

        String expected = "Invalid email or password";
        String actual = getTextById("loginError");
        String status = passOrFail(actual, expected);

        addTestResult("TC007", "Login", "Login with invalid email",
                "Email=nonexistent@gmail.com",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected error message but got: " + actual);
    }

    // ── TC008: Login with invalid password ───────────────────────────────
    @Test(priority = 3)
    public void tc008_invalidPassword() {
        userLogin(testEmail, "WrongPassword");

        String expected = "Invalid email or password";
        String actual = getTextById("loginError");
        String status = passOrFail(actual, expected);

        addTestResult("TC008", "Login", "Login with invalid password",
                "Wrong password",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected error message but got: " + actual);
    }

    // ── TC009: Login with empty fields ───────────────────────────────────
    @Test(priority = 4)
    public void tc009_emptyFields() {
        navigateTo("index.html");
        // Clear both fields to ensure they are empty
        clearAndType(By.id("email"), "");
        clearAndType(By.id("password"), "");
        clickById("loginBtn");

        String expected = "Please fill all required fields";
        String actual = getTextById("loginError");
        String status = passOrFail(actual, expected);

        addTestResult("TC009", "Login", "Login with empty fields",
                "All fields empty",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected empty-fields error but got: " + actual);
    }

    // ── TC010: Logout ────────────────────────────────────────────────────
    @Test(priority = 5)
    public void tc010_logout() {
        // Login first, then logout
        userLogin(testEmail, TEST_PASSWORD);
        waitForUrlContains("dashboard.html");
        userLogout();

        String expected = "index.html";
        String actual = driver.getCurrentUrl();
        String status = actual.contains("index.html") ? "Pass" : "Fail";

        addTestResult("TC010", "Login", "Logout",
                "Click logout button",
                BASE_URL + "/index.html", actual, status);

        Assert.assertTrue(actual.contains("index.html"),
                "Should redirect to login page but URL is: " + actual);
    }
}
