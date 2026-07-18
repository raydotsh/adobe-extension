import React, { useCallback, useMemo, useState } from "react";
import ImageUploader from "./components/ImageUploader";
import StyleSelector, { STYLES } from "./components/StyleSelector";
import GenerateButton from "./components/GenerateButton";
import BeforeAfterPreview from "./components/BeforeAfterPreview";
import { generateComposition } from "./services/api";
import "./App.css";

export default function App() {
    const [uploadedFile, setUploadedFile] = useState(null);
    const [originalPreviewUrl, setOriginalPreviewUrl] = useState(null);
    const [generatedPreviewUrl, setGeneratedPreviewUrl] = useState(null);
    const [selectedStyle, setSelectedStyle] = useState("centered");
    const [status, setStatus] = useState({
        text: "Upload an image to get started.",
        type: "info"
    });
    const [loading, setLoading] = useState(false);

    const activeStyle = useMemo(
        () => STYLES.find((style) => style.value === selectedStyle) || STYLES[0],
        [selectedStyle]
    );

    const revokeUrl = (url) => {
        if (url && url.startsWith("blob:")) {
            URL.revokeObjectURL(url);
        }
    };

    const handleFileSelect = useCallback(
        (file, errorMessage) => {
            if (!file) {
                if (errorMessage) {
                    setStatus({ text: errorMessage, type: "error" });
                }
                return;
            }

            revokeUrl(originalPreviewUrl);
            revokeUrl(generatedPreviewUrl);

            const nextOriginalUrl = URL.createObjectURL(file);
            setUploadedFile(file);
            setOriginalPreviewUrl(nextOriginalUrl);
            setGeneratedPreviewUrl(null);
            setStatus({ text: "Image ready. Choose a style and generate.", type: "success" });
        },
        [generatedPreviewUrl, originalPreviewUrl]
    );

    const handleRemove = useCallback(() => {
        revokeUrl(originalPreviewUrl);
        revokeUrl(generatedPreviewUrl);
        setUploadedFile(null);
        setOriginalPreviewUrl(null);
        setGeneratedPreviewUrl(null);
        setStatus({ text: "Upload an image to get started.", type: "info" });
    }, [generatedPreviewUrl, originalPreviewUrl]);

    const handleGenerate = useCallback(async () => {
        if (!uploadedFile) {
            setStatus({ text: "Upload an image first.", type: "error" });
            return;
        }

        setLoading(true);
        setGeneratedPreviewUrl(null);
        setStatus({ text: "Uploading image...", type: "loading" });

        try {
            const result = await generateComposition({
                imageFile: uploadedFile,
                style: selectedStyle,
                onProgress: (message) => setStatus({ text: message, type: "loading" })
            });

            setGeneratedPreviewUrl(result.imageUrl);
            setStatus({ text: "Done! Compare your original and generated image below.", type: "success" });
        } catch (error) {
            console.error("Generation failed:", error);
            setStatus({
                text: error.message || "Failed to generate image. Please try another image.",
                type: "error"
            });
        } finally {
            setLoading(false);
        }
    }, [selectedStyle, uploadedFile]);

    const handleDownload = useCallback(() => {
        if (!generatedPreviewUrl) {
            return;
        }

        const link = document.createElement("a");
        link.href = generatedPreviewUrl;
        link.download = `smart-crop-${selectedStyle}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [generatedPreviewUrl, selectedStyle]);

    return (
        <main className="panel">
            <ImageUploader
                file={uploadedFile}
                previewUrl={originalPreviewUrl}
                onFileSelect={handleFileSelect}
                onRemove={handleRemove}
            />

            <header className="panel__header">
                <h1 className="panel__title">Smart Crop Recomposer</h1>
                <p className="panel__subtitle">Make your image look intentionally designed.</p>
            </header>

            <StyleSelector
                selectedStyle={selectedStyle}
                onChange={setSelectedStyle}
                disabled={loading}
            />

            <GenerateButton
                label={activeStyle.label}
                disabled={!uploadedFile}
                loading={loading}
                onClick={handleGenerate}
            />

            <p className={`status status--${status.type}`}>{status.text}</p>

            <BeforeAfterPreview
                originalUrl={originalPreviewUrl}
                generatedUrl={generatedPreviewUrl}
                onDownload={handleDownload}
            />
        </main>
    );
}
