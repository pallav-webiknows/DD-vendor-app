import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

interface ExportPdfParams {
  title: string;
  headers: string[];
  rows: any[][];
}

export const exportPdf = async ({ title, headers, rows }: ExportPdfParams) => {
  const html = `
    <html>
    <head>
      <style>
        body{
          font-family: Arial;
          padding:20px;
        }

        h1{
          color:#166534;
        }

        table{
          width:100%;
          border-collapse:collapse;
        }

        th{
          background:#22C55E;
          color:white;
          padding:10px;
        }

        td{
          padding:8px;
          border:1px solid #ddd;
        }
      </style>
    </head>

    <body>
      <h1>${title}</h1>

      <table>
        <tr>
          ${headers.map((h) => `<th>${h}</th>`).join("")}
        </tr>

        ${rows
          .map(
            (row) => `
            <tr>
              ${row.map((cell) => `<td>${cell}</td>`).join("")}
            </tr>
          `,
          )
          .join("")}
      </table>
    </body>
    </html>
  `;

  const pdf = await Print.printToFileAsync({
    html,
  });

  await Sharing.shareAsync(pdf.uri);

  return pdf.uri;
};
