import addOnUISdk from "https://new.express.adobe.com/static/add-on-sdk/sdk.js";

const BACKEND_URL = "http://localhost:3000/recompose";
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE = 15 * 1024 * 1024;
const PROGRESS_STEPS = [
    "Analyzing subject...",
    "Finding best composition...",
    "Reframing image...",
    "Done!"
];

const recomposeButton = document.getElementById("recomposeButton");
const statusMessage = document.getElementById("statusMessage");
const imageInput = document.getElementById("imageInput");
const uploadZone = document.getElementById("uploadZone");
const uploadPreview = document.getElementById("uploadPreview");
const uploadPreviewImage = document.getElementById("uploadPreviewImage");
const removeUploadButton = document.getElementById("removeUploadButton");

let uploadedFile = null;
let uploadedPreviewUrl = null;

function setStatus(message, tone = "") {
    statusMessage.textContent = message;
    statusMessage.className = "status" + (tone ? ` status--${tone}` : "");
}

function getSelectedLayout() {
    const selected = document.querySelector('input[name="layout"]:checked');
    return selected ? selected.value : "centered";
}

function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function updateRecomposeButtonState() {
    recomposeButton.disabled = false;
}

function clearUploadedImage() {
    if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
    }

    uploadedFile = null;
    uploadedPreviewUrl = null;
    imageInput.value = "";
    uploadPreview.classList.add("hidden");
    uploadZone.classList.remove("hidden");
}

function handleUploadedFile(file) {
    if (!file) {
        return;
    }

    if (!ALLOWED_TYPES.has(file.type)) {
        setStatus("Upload a JPEG, PNG, or WebP image.", "error");
        return;
    }

    if (file.size > MAX_FILE_SIZE) {
        setStatus("Image is too large. The max size is 15 MB.", "error");
        return;
    }

    if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
    }

    uploadedFile = file;
    uploadedPreviewUrl = URL.createObjectURL(file);
    uploadPreviewImage.src = uploadedPreviewUrl;
    uploadPreview.classList.remove("hidden");
    uploadZone.classList.add("hidden");
    setStatus("Uploaded image ready. Choose a style and click Recompose.", "success");
    updateRecomposeButtonState();
}

async function runProgressAnimation() {
    for (let index = 0; index < PROGRESS_STEPS.length - 1; index += 1) {
        setStatus(PROGRESS_STEPS[index], "loading");
        await wait(700);
    }
}

async function getImageSource(sandboxProxy) {
    if (uploadedFile) {
        return {
            blob: uploadedFile,
            fileName: uploadedFile.name || "uploaded-image.png",
            source: "upload"
        };
    }

    const selectionInfo = await sandboxProxy.getSelectedImageInfo();
    if (!selectionInfo?.hasSelection || !selectionInfo?.isMedia) {
        return null;
    }

    const exportResult = await sandboxProxy.exportSelectedImage();
    if (!exportResult?.success || !(exportResult.blob instanceof Blob)) {
        return null;
    }

    return {
        blob: exportResult.blob,
        fileName: "selected-image.png",
        source: "canvas"
    };
}

async function applyProcessedImage(processedBlob, source, sandboxProxy, addOnUISdk) {
    if (source === "canvas") {
        return sandboxProxy.replaceSelectedImage(processedBlob);
    }

    try {
        await addOnUISdk.app.document.addImage(processedBlob, {
            title: "Smart Crop Result"
        });
        return { success: true };
    } catch (error) {
        console.error("Add to canvas failed:", error);
        return { success: false };
    }
}

async function recomposeImage(sandboxProxy, addOnUISdk) {
    setStatus("Analyzing subject...", "loading");
    recomposeButton.disabled = true;

    const imageSource = await getImageSource(sandboxProxy);
    if (!imageSource) {
        setStatus("Upload an image or select one on your canvas first.", "error");
        recomposeButton.disabled = false;
        return;
    }

    const progressPromise = runProgressAnimation();
    const layout = getSelectedLayout();
    const formData = new FormData();
    formData.append("image", imageSource.blob, imageSource.fileName);
    formData.append("layout", layout);

    let processedBlob = null;

    try {
        const response = await fetch(BACKEND_URL, {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error("backend-error");
        }

        processedBlob = await response.blob();
        if (!processedBlob.size) {
            throw new Error("empty-response");
        }
    } catch (error) {
        console.error("Recompose request failed:", error);
        await progressPromise;
        setStatus("We couldn't improve this image right now. Please try again.", "error");
        recomposeButton.disabled = false;
        return;
    }

    setStatus("Reframing image...", "loading");

    const applyResult = await applyProcessedImage(
        processedBlob,
        imageSource.source,
        sandboxProxy,
        addOnUISdk
    );
    await progressPromise;

    if (!applyResult?.success) {
        setStatus("We couldn't improve this image right now. Please try again.", "error");
        recomposeButton.disabled = false;
        return;
    }

    setStatus(
        imageSource.source === "canvas"
            ? "Done! Your image looks more intentional."
            : "Done! Your improved image was added to the canvas.",
        "success"
    );
    recomposeButton.disabled = false;
}

imageInput.addEventListener("change", (event) => {
    handleUploadedFile(event.target.files?.[0]);
    imageInput.value = "";
});

removeUploadButton.addEventListener("click", () => {
    clearUploadedImage();
    setStatus("Upload an image or select one on your canvas to get started.");
    updateRecomposeButtonState();
});

addOnUISdk.ready.then(async () => {
    const { runtime } = addOnUISdk.instance;
    const sandboxProxy = await runtime.apiProxy("documentSandbox");

    recomposeButton.addEventListener("click", () => recomposeImage(sandboxProxy, addOnUISdk));
    updateRecomposeButtonState();
});
