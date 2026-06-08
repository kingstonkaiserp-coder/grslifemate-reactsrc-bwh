import { AlertTriangle } from "lucide-react";
import "./RawResponse.css";

export default function RawResponse({ response }) {
  const isHTML =
    typeof response === "string" &&
    /<!doctype html>|<html|<head|<body/i.test(response);

  let isEmptyInvoice = false;

  // Try parsing JSON safely
  if (!isHTML) {
    try {
      const parsed = JSON.parse(response);

      if (parsed?.invoice_header && parsed?.line_items) {
        const headerEmpty = Object.values(parsed.invoice_header).every(
          v => v === null || v === "" || v === 0
        );

        const itemsEmpty = parsed.line_items.length === 0;
        isEmptyInvoice = headerEmpty && itemsEmpty;
      }
    } catch {
      // ignore parse errors
    }
  }

  // 🚫 BLOCK HTML RESPONSES
  if (isHTML) {
    return (
      <div className="raw-response-card error">
        <div className="raw-response-header">
          <div className="raw-response-icon-wrapper error">
            <AlertTriangle className="raw-response-icon" />
          </div>
          <h3 className="raw-response-title">Invalid Server Response</h3>
        </div>

        <p className="raw-response-message">
          The server returned a webpage instead of invoice data.
          <br />
          Please try again or contact support.
        </p>
      </div>
    );
  }

  // 🚫 EMPTY INVOICE DATA
  if (isEmptyInvoice) {
    return (
      <div className="raw-response-card error">
        <div className="raw-response-header">
          <div className="raw-response-icon-wrapper error">
            <AlertTriangle className="raw-response-icon" />
          </div>
          <h3 className="raw-response-title">No Invoice Data Found</h3>
        </div>

        <p className="raw-response-message">
          We couldn’t extract any invoice information from this file.
          <br />
          Upload a clear invoice image or PDF.
        </p>
      </div>
    );
  }

  // ❌ FALLBACK: DO NOT SHOW RAW RESPONSE
  return null;
}
