"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Network, Presentation, Activity, Home } from "lucide-react";
import styles from "./Sidebar.module.css";

export default function Sidebar() {
    const pathname = usePathname();

    const navItems = [
        { label: "Overview", href: "/", icon: <LayoutDashboard size={20} /> },
        { label: "Internal Systems", href: "/internal", icon: <Network size={20} /> },
        { label: "Investor Pitch", href: "/investor", icon: <Presentation size={20} /> },
        { label: "Landing Page", href: "/landing", icon: <Home size={20} /> },
    ];

    if (pathname === '/landing') {
        return null; // Don't show sidebar on the landing page
    }

    return (
        <aside className={styles.sidebar}>
            <div className={styles.logo}>
                <div className={styles.logoIcon}><Activity color="white" size={20} /></div>
                <span>RedThread <span style={{ fontWeight: 400, color: "var(--text-muted)" }}>SaaS</span></span>
            </div>

            <nav className={styles.nav}>
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`${styles.navLink} ${isActive ? styles.active : ""} `}
                        >
                            <div className={styles.iconContainer}>{item.icon}</div>
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className={styles.footer}>
                <div className={styles.userAvatar}></div>
                <div className={styles.userInfo}>
                    <div className={styles.userName}>Jane Founder</div>
                    <div className={styles.userRole}>Acme Corp</div>
                </div>
            </div>
        </aside>
    );
}
