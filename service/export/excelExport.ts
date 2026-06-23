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
    if (!data?.length) {
      throw new Error("No data available");
    }

    const worksheetData = [];

    if (title) {
      worksheetData.push([title]);
      worksheetData.push([]);
    }

    const headers = Object.keys(data[0]);

    worksheetData.push(headers);

    data.forEach((row) => {
      worksheetData.push(headers.map((header) => row[header] ?? ""));
    });

    const ws = XLSX.utils.aoa_to_sheet(worksheetData);

    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    const excelBinary = XLSX.write(wb, {
      type: "base64",
      bookType: "xlsx",
    });

    const fileUri =
      FileSystem.documentDirectory + `${fileName}_${Date.now()}.xlsx`;

    await FileSystem.writeAsStringAsync(fileUri, excelBinary, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const canShare = await Sharing.isAvailableAsync();

    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: fileName,
      });
    }

    return fileUri;
  } catch (error) {
    console.log("Export Excel Error:", error);
    throw error;
  }
};
