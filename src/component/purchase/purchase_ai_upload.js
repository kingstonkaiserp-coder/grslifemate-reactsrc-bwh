import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import PaperPixLogo from "../../images/PaperPix.png";
import PaperPix from "../../images/square_logo.png";
import Pix from "../../images/pix.png";
import SplashScreen from "./SplashScreen";
import UploadZone from "./UploadZone";
import InvoiceResults from "./InvoiceResults";
import RawResponse from "./RawResponse";
import Grs from "../../images/grs_logo.png";
import "./global.css";
import "./Header.css";
import "./Layout.css";
import { BASE_URL } from "../../App";
import Swal from "sweetalert2";

export default function Index() {
  const navigate = useNavigate();

  const [showSplash, setShowSplash] = useState(true);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [invoiceData, setInvoiceData] = useState(null);
  const [rawResponse, setRawResponse] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    document.title = "PaperPix | AI Invoice Vision";
  }, []);

  const cleanApiResponse = (text) => {
    if (!text) return text;
    return text.replace(/```json/g, "").replace(/```/g, "").trim();
  };

  const handleFileSelect = useCallback((selectedFile) => {
    setFile(selectedFile);
    // alert("File selected successfully");
  }, []);

  const handleRemoveFile = useCallback(() => {
    setFile(null);
    setInvoiceData(null);
    setRawResponse(null);
  }, []);

  const handleSubmit = async () => {
    if (!file) {
      // alert("Please upload a file first");
      Swal.fire('warning','Please upload a file first','warning');
      return;
    }

    const formData = new FormData();
    formData.append("imageFile", file);
    formData.append("id", localStorage.getItem("id") || "");

    try {
      setLoading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      const response = await fetch(`${BASE_URL}/ai_analyze`, {
        method: "POST",
        body: formData
      });

      clearInterval(progressInterval);
      setProgress(100);

      const text = await response.text();

      // try {
      //   const cleaned = cleanApiResponse(text);
      //   let parsed = JSON.parse(cleaned);

      //   if (parsed.response && typeof parsed.response === "string") {
      //     parsed = JSON.parse(parsed.response);
      //   }

      //   if (parsed.invoice_header && parsed.line_items) {
      //     setInvoiceData(parsed);
      //     // alert("Invoice parsed successfully!");
      //   } else {
      //     setInvoiceData(null);
      //   }

      //   setRawResponse(text);
      //   setFile(null);
      // } catch (e) {
      //   setInvoiceData(null);
      //   setRawResponse(text);
      //   // alert("Could not parse invoice structure");
      //    Swal.fire('warning','Could not parse invoice structure','warning');
      // }

      try {
          const cleaned = cleanApiResponse(text);
          // 1. Parse the outer wrapper first
          const outerParsed = JSON.parse(cleaned);

          // 2. Handle the nested "response" string
          let invoiceData = outerParsed;
          if (outerParsed.response && typeof outerParsed.response === "string") {
            invoiceData = JSON.parse(outerParsed.response);
          }

          // 3. Set the Invoice Data
          if (invoiceData.invoice_header && invoiceData.line_items) {
            setInvoiceData(invoiceData);
          } else {
            setInvoiceData(null);
          }

          // 4. Access image_url correctly from the outer object
          // Don't JSON.parse the URL string, just use it directly
          if (outerParsed.image_url) {
            setImageUrl(outerParsed.image_url);
          }

          setRawResponse(text);
          setFile(null);
        } catch (e) {
          console.error("Parsing error:", e);
          setInvoiceData(null);
          alert("Could not parse invoice structure");
        }

    } catch (e) {
      // alert("Upload failed");
      Swal.fire('info','Upload failed', 'info');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const handleJsonSubmit = () => {
    if (!invoiceData) {
      // alert("No invoice data");
      Swal.fire('warning', 'No invoice data','question');
      return;
    }

    navigate("/Purchase/purchaser_entry", {
      state: { invoiceData, imageUrl }
    });
  };

  const isInvoiceDataEmpty = (data) => {
    if (!data) return true;

    const headerValues = Object.values(data.invoice_header || {});
    const hasValidHeader = headerValues.some(
      v => v !== null && v !== "" && v !== 0
    );

    const hasLineItems =
      Array.isArray(data.line_items) && data.line_items.length > 0;

    return !hasValidHeader && !hasLineItems;
  };

  return (
    <>
    {/* <div style={{ width: '100%', height: 1200, position: 'relative' }}> */}
      {/* <LiquidEther
      colors={[ '#101827', '#ef4444', '#0a0f1a' ]}
      mouseForce={20}
      cursorSize={100}
      isViscous={false}
      viscous={30}
      iterationsViscous={32}
      iterationsPoisson={32}
      resolution={0.5}
      isBounce={false}
      autoDemo={true}
      autoSpeed={0.5}
      autoIntensity={2.2}
      takeoverDuration={0.25}
      autoResumeDelay={3000}
      autoRampDuration={0.6}
    /> */}
      {showSplash && (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      )}

      {!showSplash && (
        <div className="app-container grid-bg bg-mesh">
          {/* Header */}
          <header className="header">
            <div className="header-container">
              <div className="header-left">
                <img
                  src={Pix}
                  alt="PaperPix"
                  className="header-logo"
                />
                <div>
                  {/* <h1 className="header-title text-gradient">
                    PaperPix
                  </h1> */}
                  {/* <img
                    src={PaperPixLogo}
                    alt="PaperPix"
                    className="header-title text-gradient"
                    style={{ width: '45px', height: '45px' }}
                  />
                  <p className="header-subtitle">
                    AI Invoice Vision
                  </p> */}
                </div>
              </div>

              <div className="header-right">
                <div className="status-badge">
                  <div className="status-dot" />
                  <span className="status-text">AI Powered</span>
                </div>
              </div>
            </div>
          </header>

          {/* Main */}
          <main className="main-content">
            <div className="page-header">
              <h2 className="page-title">
                Paper Documents with{" "}
                <span
                  className="neon-text"
                  style={{ color: "var(--accent)" }}
                >
                  AI
                </span>
              </h2>
              <p className="page-subtitle">
                Upload invoices and extract structured data instantly.
                Export to Excel, PDF, JSON, or XML.
              </p>
            </div>

            <div className="content-area">
              <UploadZone
                onFileSelect={handleFileSelect}
                selectedFile={file}
                onRemoveFile={handleRemoveFile}
                isLoading={loading}
                progress={progress}
                onSubmit={handleSubmit}
              />

             
            </div>
          </main>
           {/* {invoiceData && (
                <InvoiceResults
                  data={invoiceData}
                  onSubmit={handleJsonSubmit}
                />
              )}

              {!invoiceData && rawResponse && (
                <RawResponse response={rawResponse} />
              )} */}

          {invoiceData && !isInvoiceDataEmpty(invoiceData) && (
            <InvoiceResults
              data={invoiceData}
              onSubmit={handleJsonSubmit}
            />
          )}

          {invoiceData && isInvoiceDataEmpty(invoiceData) && (
            <div className="empty-state">
              ❌ No invoice data detected. Please upload a valid invoice.
            </div>
          )}

          {!invoiceData && rawResponse && (
            <RawResponse response={rawResponse} />
          )}

          {/* Footer */}
          <footer className="footer">
            <p>Powered by <b><img src={Grs} alt="GRS" className="grs-logo" />&nbsp;&nbsp;<a href="https://grsystems.co.in" target="_blank" style={{ color: '#25b10c' }}>GR Systems</a></b></p>
          </footer>
        </div>
      )}
      {/* </div> */}
    </>
  );
}
