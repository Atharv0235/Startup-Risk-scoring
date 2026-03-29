import styles from "./Card.module.css";

export default function Card({ title, subtitle, children, className = "", hoverable = false }) {
    return (
        <div className={`glass-panel ${styles.card} ${hoverable ? styles.hoverEffect : ""} ${className}`}>
            {(title || subtitle) && (
                <header>
                    {title && <h3 className={styles.title}>{title}</h3>}
                    {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                </header>
            )}
            <div className={styles.content}>
                {children}
            </div>
        </div>
    );
}
