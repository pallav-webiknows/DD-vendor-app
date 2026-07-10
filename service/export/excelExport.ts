import * as XLSX from "xlsx";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

interface ExportExcelParams {
  fileName: string;
  sheetName?: string;
  title?: string;
  data: Record<string, any>[];
}

export const exportExcel = async ({
  fileName,
  sheetName = "Report",
  title,
  data,
}: ExportExcelParams) => {
  try {
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("No data available for export.");
    }

    console.log("========== EXCEL EXPORT ==========");
    console.log("Data:", data);

    const safeFileName = fileName.replace(/[^\w-]/g, "_");

    // Create worksheet from JSON
    const ws = XLSX.utils.json_to_sheet(data);

    // Add title if provided
    if (title) {
      XLSX.utils.sheet_add_aoa(ws, [[title]], {
        origin: "A1",
      });
    }

    // Verify worksheet contains data
    console.log("Worksheet:", XLSX.utils.sheet_to_json(ws, { header: 1 }));

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    // Generate Base64 Excel
    const excelBase64 = XLSX.write(wb, {
      type: "base64",
      bookType: "xlsx",
    });

    const fileUri =
      FileSystem.documentDirectory + `${safeFileName}_${Date.now()}.xlsx`;

    await FileSystem.writeAsStringAsync(fileUri, excelBase64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const info = await FileSystem.getInfoAsync(fileUri);

    console.log("Excel file info:", info);

    if (!info.exists) {
      throw new Error("Excel file was not created.");
    }

    const canShare = await Sharing.isAvailableAsync();

    if (!canShare) {
      throw new Error("Sharing is not available on this device.");
    }

    await Sharing.shareAsync(fileUri, {
      mimeType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      dialogTitle: safeFileName,
      UTI: "org.openxmlformats.spreadsheetml.sheet",
    });

    return fileUri;
  } catch (error) {
    console.error("Excel Export Error:", error);
    throw error;
  }
};
