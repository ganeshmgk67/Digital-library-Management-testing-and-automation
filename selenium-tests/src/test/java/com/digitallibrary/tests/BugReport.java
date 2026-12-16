package com.digitallibrary.tests;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import java.io.FileOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;

/**
 * Utility class that generates the {@code Bug_Report.xlsx} file
 * containing all defects discovered during the test run.
 *
 * Columns: Bug ID | Module | Expected | Actual | Severity | Status
 */
public class BugReport {

    private static final String FILE_NAME = "Bug_Report.xlsx";

    private static final String[] HEADERS = {
            "Bug ID", "Module", "Expected", "Actual", "Severity", "Status"
    };

    /**
     * Write the collected bugs to an Excel file.
     * Skips generation if the bug list is empty.
     */
    public static void generate(List<Map<String, String>> bugs) {
        if (bugs == null || bugs.isEmpty()) {
            System.out.println("No bugs found — Bug_Report.xlsx not generated.");
            return;
        }

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Bug Report");

            // ── Header row ───────────────────────────────────────────────
            CellStyle headerStyle = createHeaderStyle(workbook);
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < HEADERS.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(HEADERS[i]);
                cell.setCellStyle(headerStyle);
            }

            // ── Severity colour styles ───────────────────────────────────
            CellStyle highStyle   = createSeverityStyle(workbook, IndexedColors.RED);
            CellStyle mediumStyle = createSeverityStyle(workbook, IndexedColors.ORANGE);
            CellStyle lowStyle    = createSeverityStyle(workbook, IndexedColors.GOLD);

            // ── Data rows ────────────────────────────────────────────────
            for (int i = 0; i < bugs.size(); i++) {
                Row row = sheet.createRow(i + 1);
                Map<String, String> bug = bugs.get(i);

                for (int j = 0; j < HEADERS.length; j++) {
                    Cell cell = row.createCell(j);
                    String value = bug.getOrDefault(HEADERS[j], "");
                    cell.setCellValue(value);

                    // Colour-code the Severity column
                    if ("Severity".equals(HEADERS[j])) {
                        switch (value) {
                            case "High":   cell.setCellStyle(highStyle);   break;
                            case "Medium": cell.setCellStyle(mediumStyle); break;
                            case "Low":    cell.setCellStyle(lowStyle);    break;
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
            System.out.println("Bug report generated: " + FILE_NAME
                    + "  (" + bugs.size() + " bug(s))");

        } catch (IOException e) {
            System.err.println("Error generating bug report: " + e.getMessage());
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
        style.setFillForegroundColor(IndexedColors.DARK_RED.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    private static CellStyle createSeverityStyle(Workbook wb, IndexedColors color) {
        CellStyle style = wb.createCellStyle();
        Font font = wb.createFont();
        font.setBold(true);
        font.setColor(color.getIndex());
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }
}
