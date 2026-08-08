import { useCallback, useState } from "react";
import { Upload, FileText, X, Sparkles } from "lucide-react";
import "./UploadZone.css";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onRemoveFile: () => void;
  isLoading: boolean;
  progress: number;
  onSubmit: () => void;
}

export default function UploadZone({
  onFileSelect,
  selectedFile,
  onRemoveFile,
  isLoading,
  progress,
  onSubmit,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFileSelect(file);
    },
    [onFileSelect]
  );

  return (
    <div className="upload-card">
      {/* Upload Zone */}
      <div
        className={`upload-zone ${isDragging ? "active" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".jpeg,.jpg,.png,.gif,.pdf"
          style={{ display: "none" }}
          onChange={handleFileInput}
        />

        <div className="upload-icon-wrapper">
          <Upload className="upload-icon" />
        </div>

        <h3 className="upload-title">Drop your files here</h3>
        <p className="upload-subtitle">or click to browse from your device</p>

        <div className="file-badges">
          <span className="badge badge-images">Images</span>
          <span className="badge badge-pdf">PDF</span>
        </div>
      </div>

      {/* Selected File */}
      {selectedFile && (
        <div className="selected-file">
          <div className="file-info">
            <div className="file-details">
              <div className="file-icon-wrapper">
                <FileText className="file-icon" />
              </div>
              <div>
                <p className="file-name">{selectedFile.name}</p>
                <p className="file-size">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveFile();
              }}
              className="remove-btn"
            >
              <X className="remove-icon" />
            </button>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      {isLoading && (
        <div className="progress-container">
          <div className="progress-header">
            <span className="progress-label">Processing...</span>
            <span className="progress-value">{progress}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="actions">
        <button
          className="btn_upload btn-outline"
          // style={{ backgroundColor: 'ThreeDFace', color: 'white' }}
          onClick={() => document.getElementById("file-input")?.click()}
        >
          Browse Files
        </button>

        <button
          className="btn_upload btn-primary_btn"
          onClick={onSubmit}
          disabled={!selectedFile || isLoading}
        >
          <Sparkles className="btn-icon" />
          Analyze
        </button>
      </div>
    </div>
  );
}
