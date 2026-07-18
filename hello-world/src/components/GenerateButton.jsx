import React from "react";

export default function GenerateButton({ label, disabled, loading, onClick }) {
    return (
        <button className="primary-btn" type="button" disabled={disabled || loading} onClick={onClick}>
            {loading ? "Generating..." : `✨ ${label}`}
        </button>
    );
}
