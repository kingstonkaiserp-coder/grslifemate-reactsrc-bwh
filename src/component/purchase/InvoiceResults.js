import {
  FileSpreadsheet,
  FileText,
  FileJson,
  FileCode,
  ArrowRight,
  Receipt
} from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./InvoiceResults.css";

export default function InvoiceResults({ data, onSubmit }) {
  const downloadExcel = () => {
    const wb = XLSX.utils.book_new();

    const wsHeader = XLSX.utils.json_to_sheet([data.invoice_header]);
    XLSX.utils.book_append_sheet(wb, wsHeader, "Header");

    const wsItems = XLSX.utils.json_to_sheet(data.line_items);
    XLSX.utils.book_append_sheet(wb, wsItems, "Items");

    XLSX.writeFile(wb, "invoice.xlsx");
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("AI Parsed Invoice", 14, 15);

    const headerRows = Object.entries(data.invoice_header).map(
      ([k, v]) => [k, String(v)]
    );

    autoTable(doc, {
      head: [["Field", "Value"]],
      body: headerRows,
      startY: 20
    });

    const items = data.line_items || [];

    if (items.length > 0) {
      const columns = Object.keys(items[0]);

      autoTable(doc, {
        head: [columns],
        body: items.map(row => Object.values(row).map(String)),
        startY: doc.lastAutoTable && doc.lastAutoTable.finalY
          ? doc.lastAutoTable.finalY + 10
          : 30
      });
    }

    doc.save("invoice.pdf");
  };

  const downloadJSON = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(data, null, 2));

    const a = document.createElement("a");
    a.href = dataStr;
    a.download = "invoice.json";
    a.click();
  };

  const downloadXML = () => {
    let xml = "<invoice><invoice_header>";

    Object.entries(data.invoice_header).forEach(([k, v]) => {
      xml += `<${k}>${v}</${k}>`;
    });

    xml += "</invoice_header><line_items>";

    data.line_items.forEach(item => {
      xml += "<item>";
      Object.entries(item).forEach(([k, v]) => {
        xml += `<${k}>${v}</${k}>`;
      });
      xml += "</item>";
    });

    xml += "</line_items></invoice>";

    const blob = new Blob([xml], { type: "application/xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "invoice.xml";
    a.click();
  };

  return (
    <div className="results-container">
      {/* Invoice Header */}
      <div className="result-card">
        <div className="card-header">
          <div className="card-title-section">
            <div className="card-icon-wrapper accent">
              <Receipt className="card-icon accent" />
            </div>
            <h3 className="card-title">Invoice Header</h3>
          </div>

          <div className="export-buttons">
            <button onClick={downloadExcel} className="export-btn excel">
              <FileSpreadsheet className="export-icon" />
              Excel
            </button>
            <button onClick={downloadPDF} className="export-btn pdf">
              <FileText className="export-icon" />
              PDF
            </button>
            <button onClick={downloadJSON} className="export-btn json">
              <FileJson className="export-icon" />
              JSON
            </button>
            <button onClick={downloadXML} className="export-btn xml">
              <FileCode className="export-icon" />
              XML
            </button>
          </div>
        </div>

        <div className="data-grid">
          {Object.entries(data.invoice_header).map(([key, value]) => (
            <div key={key} className="data-row">
              <span className="data-label">
                {key.replace(/_/g, " ")}
              </span>
              <span className="data-value">
                {String(value)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Line Items */}
      <div className="result-card">
        <div className="card-header">
          <div className="card-title-section">
            <div className="card-icon-wrapper primary">
              <FileText className="card-icon primary" />
            </div>
            <h3 className="card-title">Line Items</h3>
            <span className="items-badge">
              {data.line_items.length} items
            </span>
          </div>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                {data.line_items[0] &&
                  Object.keys(data.line_items[0]).map(key => (
                    <th key={key}>{key.replace(/_/g, " ")}</th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {data.line_items.map((item, rowIndex) => (
                <tr key={rowIndex}>
                  {Object.values(item).map((value, colIndex) => (
                    <td key={colIndex}>{String(value)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit */}
      <div className="submit-container">
        <button onClick={onSubmit} className="btn-submit">
          Submit Invoice
          <ArrowRight className="btn-submit-icon" />
        </button>
      </div>
    </div>
  );
}
