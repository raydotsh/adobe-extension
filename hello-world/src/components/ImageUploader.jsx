import React from "react";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function ImageUploader({ file, previewUrl, onFileSelect, onRemove }) {
    const inputRef = React.useRef(null);

    const handleFile = (selectedFile) => {
        if (!selectedFile) {
            return;
        }

        if (!ALLOWED_TYPES.has(selectedFile.type)) {
            onFileSelect(null, "Upload a JPEG, PNG, or WebP image.");
            return;
        }

        if (selectedFile.size > MAX_FILE_SIZE) {
            onFileSelect(null, "Image is too large. The max size is 10 MB.");
            return;
        }

        onFileSelect(selectedFile);
    };

    return (
        <section className="upload-section">
            {!previewUrl ? (
                <label className="upload-zone" htmlFor="imageInput">
                    <span className="upload-zone__label">Upload Image</span>
                    <span className="upload-zone__hint">JPEG, PNG, or WebP</span>
                    <input
                        ref={inputRef}
                        id="imageInput"
                        className="upload-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) => {
                            handleFile(event.target.files?.[0]);
                            event.target.value = "";
                        }}
                    />
                </label>
            ) : (
                <div className="upload-preview">
                    <label className="upload-preview__change" htmlFor="imageInputReplace">
                        <img className="upload-preview__image" src={previewUrl} alt="Uploaded preview" />
                        <span className="upload-preview__change-label">Click to change image</span>
                    </label>
                    <input
                        id="imageInputReplace"
                        className="upload-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) => {
                            handleFile(event.target.files?.[0]);
                            event.target.value = "";
                        }}
                    />
                    <button className="upload-preview__remove" type="button" onClick={onRemove}>
                        Remove
                    </button>
                </div>
            )}
            {file && <p className="upload-filename">{file.name}</p>}
        </section>
    );
}
