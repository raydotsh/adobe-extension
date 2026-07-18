const BACKEND_URL = "http://localhost:3000/generate";

export async function generateComposition({ imageFile, style, onProgress }) {
    onProgress?.("Uploading image...");

    const formData = new FormData();
    formData.append("image", imageFile, imageFile.name || "upload.jpg");
    formData.append("style", style);

    onProgress?.("Generating composition...");

    const response = await fetch(BACKEND_URL, {
        method: "POST",
        body: formData
    });

    if (!response.ok) {
        let message = "Failed to generate image.";
        try {
            const errorBody = await response.json();
            if (errorBody?.error) {
                message = errorBody.error;
            }
        } catch (_parseError) {
            // Keep default message.
        }
        throw new Error(message);
    }

    onProgress?.("Finalizing design...");

    const result = await response.json();

    if (result.imageBase64) {
        return {
            imageUrl: `data:${result.mimeType || "image/jpeg"};base64,${result.imageBase64}`,
            style: result.style
        };
    }

    if (result.imageUrl) {
        return {
            imageUrl: result.imageUrl,
            style: result.style
        };
    }

    throw new Error("empty-response");
}
