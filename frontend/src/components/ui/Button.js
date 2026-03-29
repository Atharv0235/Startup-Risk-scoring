import styles from "./Button.module.css";

export default function Button({ children, variant = "primary", className = "", pulse = false, onClick, type = "button" }) {
    const variantClass = styles[variant] || styles.primary;
    return (
        <button
            type={type}
            onClick={onClick}
            className={`${styles.button} ${variantClass} ${pulse ? styles.pulse : ""} ${className}`}
        >
            {children}
        </button>
    );
}
