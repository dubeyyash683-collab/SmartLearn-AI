
import { useState, useEffect } from "react";
import "./Documents.css";

function Documents({ documents = [], loading = false }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!selectedFile instanceof File || !selectedFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const handleSelectDocument = (doc) => {
    setSelectedFile(doc);
    setShowPreview(false);
  };

  const handleGenerateSummary = () => {
    if (!selectedFile) return;
    alert(`Generating Summary for: ${selectedFile.originalFileName}`);
  };

  const handleAskAI = () => {
    if (!selectedFile) return;
    alert(`Opening AI Chat for: ${selectedFile.originalFileName}`);
  };

  const handleGenerateQuiz = () => {
    if (!selectedFile) return;
    alert(`Generating Quiz from: ${selectedFile.originalFileName}`);
  };

  return (
    <div className="documents-page">
      <div className="documents-header">
        <div>
          <h1>My Documents</h1>
          <p>Manage all your study materials in one place.</p>
        </div>
      </div>

      <div className="documents-content">
        <div className="documents-list-section">
          <h2>Uploaded Documents</h2>

          {loading ? (
            <p className="empty-state">Loading documents...</p>
          ) : documents.length === 0 ? (
            <p className="empty-state">No documents uploaded yet.</p>
          ) : (
            <div className="documents-list">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className={`document-card ${
                    selectedFile?.id === doc.id ? "active" : ""
                  }`}
                  onClick={() => handleSelectDocument(doc)}
                >
                  <div className="doc-info">
                    <h3>{doc.originalFileName}</h3>
                    <p>
                      {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="selected-document-panel">
          <h2>Selected Document</h2>

          {selectedFile ? (
            <div className="selected-file-details">
              {showPreview && (
                <div className="pdf-preview">
                  <p>
                    PDF preview ke liye abhi backend se file fetch karna
                    zaroori hai.
                  </p>
                </div>
              )}

              <p>
                <strong>File Name:</strong>{" "}
                {selectedFile.originalFileName}
              </p>

              <p>
                <strong>File Size:</strong>{" "}
                {(selectedFile.fileSize / 1024 / 1024).toFixed(2)} MB
              </p>

              <p>
                <strong>Type:</strong> PDF
              </p>

              <button
                className="action-btn"
                onClick={() => setShowPreview(!showPreview)}
              >
                {showPreview ? "Close Preview" : "Preview PDF"}
              </button>

              <div className="action-buttons">
                <button
                  className="action-btn summary-btn"
                  onClick={handleGenerateSummary}
                >
                  Generate Summary
                </button>

                <button
                  className="action-btn ask-btn"
                  onClick={handleAskAI}
                >
                  Ask AI
                </button>

                <button
                  className="action-btn quiz-btn"
                  onClick={handleGenerateQuiz}
                >
                  Generate Quiz
                </button>
              </div>
            </div>
          ) : (
            <p className="empty-state">
              Select a document to view details and actions.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Documents;
