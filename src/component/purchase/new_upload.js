import React, { useRef, useState } from "react";
import "./FileUpload.css";

export default function FileUpload() {
  const fileInputRef = useRef();
  const [files, setFiles] = useState([]);

  const handleFiles = (selectedFiles) => {
    setFiles([...selectedFiles]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="page-bg">
      {/* Header */}
      <div className="header-card">
        <div className="logo">⬆</div>
        <div>
          <h2>PaperPix</h2>
          <p>Upload your documents securely</p>
        </div>
      </div>

      {/* Upload Card */}
      <div className="upload-card">
        <div
          className="drop-zone"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
        >
          <div className="upload-icon">⬆</div>

          <h3>Drop your files here</h3>
          <p>or click to browse from your device</p>

          <div className="tags">
            <span className="tag blue">Images</span>
            <span className="tag green">PDF</span>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            hidden
            multiple
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        <div className="actions">
          <button className="btn-outline">Browse Files</button>
          <button className="btn-primary">✔ Submit</button>
        </div>
      </div>
    </div>
  );
}
