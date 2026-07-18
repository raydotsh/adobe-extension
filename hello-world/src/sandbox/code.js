import addOnSandboxSdk from "add-on-sdk-document-sandbox";
import { editor, constants } from "express-document-sdk";

const { runtime } = addOnSandboxSdk.instance;

function start() {
    const sandboxApi = {
        getSelectedImageInfo() {
            try {
                if (!editor.context.hasSelection) {
                    return { hasSelection: false, isMedia: false };
                }

                const selectedNode = editor.context.selection[0];
                const isMedia = selectedNode.type === constants.SceneNodeType.mediaContainer;

                return {
                    hasSelection: true,
                    isMedia
                };
            } catch (error) {
                console.error("[Sandbox] getSelectedImageInfo:", error);
                return { hasSelection: false, isMedia: false };
            }
        },

        async exportSelectedImage() {
            try {
                if (!editor.context.hasSelection) {
                    return { success: false, error: "no-selection" };
                }

                const selectedNode = editor.context.selection[0];
                if (!selectedNode || typeof selectedNode.createRendition !== "function") {
                    return { success: false, error: "not-exportable" };
                }

                const rendition = await selectedNode.createRendition({ format: "png", scale: 1 });
                if (!rendition?.blob) {
                    return { success: false, error: "empty-rendition" };
                }

                return { success: true, blob: rendition.blob };
            } catch (error) {
                console.error("[Sandbox] exportSelectedImage:", error);
                return { success: false, error: "export-failed" };
            }
        },

        async replaceSelectedImage(imageBlob) {
            try {
                if (!editor.context.hasSelection) {
                    return { success: false, error: "no-selection" };
                }

                const selectedNode = editor.context.selection[0];
                if (selectedNode.type !== constants.SceneNodeType.mediaContainer) {
                    return { success: false, error: "not-media" };
                }

                const bitmapImage = await editor.loadBitmapImage(imageBlob);

                editor.queueAsyncEdit(() => {
                    selectedNode.replaceMedia(bitmapImage);
                });

                return { success: true };
            } catch (error) {
                console.error("[Sandbox] replaceSelectedImage:", error);
                return { success: false, error: "replace-failed" };
            }
        }
    };

    runtime.exposeApi(sandboxApi);
}

start();
