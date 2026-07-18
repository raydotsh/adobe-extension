import React from "react";

export default function BeforeAfterPreview({ originalUrl, generatedUrl, onDownload }) {
    if (!generatedUrl) {
        return null;
    }

    return (
        <section className="preview-section">
            <div className="preview-divider" />
            <div className="preview-grid">
                <div className="preview-card">
                    <p className="preview-card__label">Original Image</p>
                    <img className="preview-card__image" src={originalUrl} alt="Original" />
                </div>
                <div className="preview-card">
                    <p className="preview-card__label">Generated Image</p>
                    <img className="preview-card__image" src={generatedUrl} alt="Generated" />
                </div>
            </div>
            <button className="secondary-btn" type="button" onClick={onDownload}>
                Download
            </button>
        </section>
    );
}
