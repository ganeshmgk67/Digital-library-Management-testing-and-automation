package com.digitallibrary.tests;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import java.io.FileOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;

/**
 * Utility class that generates the {@code Digital_Library_Test_Cases.xlsx}
 * file after all tests have finished.
 *
 * Columns: Test Case ID | Module | Test Scenario | Test Data |
 *          Expected Result | Actual Result | Status
 */
public class ExcelReporter {

    private static final String FILE_NAME = "Digital_Library_Test_Cases.xlsx";

    private static final String[] HEADERS = {
            "Test Case ID", "Module", "Test Scenario", "Test Data",
            "Expected Result", "Actual Result", "Status"
    };

    /**
     * Write the collected test results to an Excel file.
     */
    public static void generate(List<Map<String, String>> results) {
        if (results == null || results.isEmpty()) {
            System.out.println("No test results to write.");
            return;
        }

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Test Cases");

            // ── Header row ───────────────────────────────────────────────
            CellStyle headerStyle = createHeaderStyle(workbook);
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < HEADERS.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(HEADERS[i]);
                cell.setCellStyle(headerStyle);
            }

            // ── Styles for Pass / Fail ───────────────────────────────────
            CellStyle passStyle = createStatusStyle(workbook, IndexedColors.GREEN);
            CellStyle failStyle = createStatusStyle(workbook, IndexedColors.RED);

            // ── Data rows ────────────────────────────────────────────────
            for (int i = 0; i < results.size(); i++) {
                Row row = sheet.createRow(i + 1);
                Map<String, String> record = results.get(i);

                for (int j = 0; j < HEADERS.length; j++) {
                    Cell cell = row.createCell(j);
                    String value = record.getOrDefault(HEADERS[j], "");
                    cell.setCellValue(value);

                    // Colour-code the Status column
                    if ("Status".equals(HEADERS[j])) {
                        if ("Pass".equals(value)) {
                            cell.setCellStyle(passStyle);
                        } else if ("Fail".equals(value)) {
                            cell.setCellStyle(failStyle);
                        }
                    }
                }
            }

            // ── Auto-size columns ────────────────────────────────────────
            for (int i = 0; i < HEADERS.length; i++) {
                sheet.autoSizeColumn(i);
            }

            // ── Write to file ────────────────────────────────────────────
            try (FileOutputStream fos = new FileOutputStream(FILE_NAME)) {
                workbook.write(fos);
            }
            System.out.println("Test case report generated: " + FILE_NAME);

        } catch (IOException e) {
            System.err.println("Error generating test case report: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // ── Style helpers ────────────────────────────────────────────────────

    private static CellStyle createHeaderStyle(Workbook wb) {
        CellStyle style = wb.createCellStyle();
        Font font = wb.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    private static CellStyle createStatusStyle(Workbook wb, IndexedColors color) {
        CellStyle style = wb.createCellStyle();
        Font font = wb.createFont();
        font.setBold(true);
        font.setColor(color.getIndex());
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }
}
