package com.digitallibrary.tests;

import org.openqa.selenium.By;
import org.testng.Assert;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

/**
 * Registration module tests (TC001 – TC005, TC027, TC028).
 *
 * Covers: valid registration, duplicate email, empty fields,
 * invalid email, mismatched passwords, short password, invalid phone.
 */
public class RegistrationTest extends BaseTest {

    @BeforeClass
    public void openRegisterPage() {
        navigateTo("register.html");
    }

    // ── TC001: Register valid user ───────────────────────────────────────
    @Test(priority = 1)
    public void tc001_registerValidUser() {
        navigateTo("register.html");

        clearAndType(By.id("fullName"), "Test User");
        clearAndType(By.id("email"), testEmail);
        clearAndType(By.id("password"), TEST_PASSWORD);
        clearAndType(By.id("confirmPassword"), TEST_PASSWORD);
        clearAndType(By.id("phone"), "1234567890");
        clickById("registerBtn");

        String expected = "Registration successful. You can now log in.";
        String actual = getTextById("registrationMessage");
        String status = passOrFail(actual, "Registration successful");

        addTestResult("TC001", "Registration", "Register valid user",
                "Name=Test User, Email=" + testEmail,
                expected, actual, status);

        Assert.assertTrue(actual.contains("Registration successful"),
                "Expected success message but got: " + actual);
    }

    // ── TC002: Register existing email ───────────────────────────────────
    @Test(priority = 2)
    public void tc002_registerExistingEmail() {
        navigateTo("register.html");

        clearAndType(By.id("fullName"), "Test User");
        clearAndType(By.id("email"), testEmail);          // same email as TC001
        clearAndType(By.id("password"), TEST_PASSWORD);
        clearAndType(By.id("confirmPassword"), TEST_PASSWORD);
        clearAndType(By.id("phone"), "1234567890");
        clickById("registerBtn");

        String expected = "Email already registered";
        String actual = getTextById("registrationMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC002", "Registration", "Register existing email",
                "Existing email: " + testEmail,
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected duplicate-email error but got: " + actual);
    }

    // ── TC003: Empty fields ──────────────────────────────────────────────
    @Test(priority = 3)
    public void tc003_emptyFields() {
        navigateTo("register.html");

        // Do not fill anything, just click Register
        clickById("registerBtn");

        String expected = "Please fill all required fields";
        String actual = getTextById("registrationMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC003", "Registration", "Try empty fields",
                "All fields empty",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected empty-fields error but got: " + actual);
    }

    // ── TC004: Invalid email ─────────────────────────────────────────────
    @Test(priority = 4)
    public void tc004_invalidEmail() {
        navigateTo("register.html");

        clearAndType(By.id("fullName"), "Test User");
        clearAndType(By.id("email"), "invalidemail");     // no @ sign
        clearAndType(By.id("password"), TEST_PASSWORD);
        clearAndType(By.id("confirmPassword"), TEST_PASSWORD);
        clearAndType(By.id("phone"), "1234567890");
        clickById("registerBtn");

        String expected = "Please enter a valid email address";
        String actual = getTextById("registrationMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC004", "Registration", "Try invalid email",
                "Email=invalidemail",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected invalid-email error but got: " + actual);
    }

    // ── TC005: Mismatched passwords ──────────────────────────────────────
    @Test(priority = 5)
    public void tc005_mismatchedPasswords() {
        navigateTo("register.html");

        clearAndType(By.id("fullName"), "Test User");
        clearAndType(By.id("email"), "mismatch_" + timestamp + "@gmail.com");
        clearAndType(By.id("password"), TEST_PASSWORD);
        clearAndType(By.id("confirmPassword"), "Different@123");
        clearAndType(By.id("phone"), "1234567890");
        clickById("registerBtn");

        String expected = "Password does not match";
        String actual = getTextById("registrationMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC005", "Registration", "Try mismatched passwords",
                "Password mismatch",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected mismatch error but got: " + actual);
    }

    // ── TC027: Short password ────────────────────────────────────────────
    @Test(priority = 6)
    public void tc027_shortPassword() {
        navigateTo("register.html");

        clearAndType(By.id("fullName"), "Test User");
        clearAndType(By.id("email"), "short_" + timestamp + "@gmail.com");
        clearAndType(By.id("password"), "Ab@1");          // < 6 characters
        clearAndType(By.id("confirmPassword"), "Ab@1");
        clearAndType(By.id("phone"), "1234567890");
        clickById("registerBtn");

        String expected = "Password must be at least 6 characters";
        String actual = getTextById("registrationMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC027", "Registration", "Register with short password",
                "Password=Ab@1 (4 chars)",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected short-password error but got: " + actual);
    }

    // ── TC028: Invalid phone ─────────────────────────────────────────────
    @Test(priority = 7)
    public void tc028_invalidPhone() {
        navigateTo("register.html");

        clearAndType(By.id("fullName"), "Test User");
        clearAndType(By.id("email"), "phone_" + timestamp + "@gmail.com");
        clearAndType(By.id("password"), TEST_PASSWORD);
        clearAndType(By.id("confirmPassword"), TEST_PASSWORD);
        clearAndType(By.id("phone"), "abc");              // invalid characters
        clickById("registerBtn");

        String expected = "Please enter a valid phone number";
        String actual = getTextById("registrationMessage");
        String status = passOrFail(actual, expected);

        addTestResult("TC028", "Registration", "Register with invalid phone",
                "Phone=abc",
                expected, actual, status);

        Assert.assertTrue(actual.contains(expected),
                "Expected invalid-phone error but got: " + actual);
    }
}
