import React from "react";

const STYLES = [
    { value: "centered", label: "Make it Intentional" },
    { value: "text-friendly", label: "Make Room for Text" },
    { value: "cinematic", label: "Cinematic" },
    { value: "social-post", label: "Social Post" }
];

export default function StyleSelector({ selectedStyle, onChange, disabled }) {
    return (
        <fieldset className="layout-group">
            <legend className="layout-group__legend">Choose a style</legend>
            {STYLES.map((style) => (
                <label key={style.value} className="layout-option">
                    <input
                        type="radio"
                        name="layout"
                        value={style.value}
                        checked={selectedStyle === style.value}
                        disabled={disabled}
                        onChange={() => onChange(style.value)}
                    />
                    <span>{style.label}</span>
                </label>
            ))}
        </fieldset>
    );
}

export { STYLES };
