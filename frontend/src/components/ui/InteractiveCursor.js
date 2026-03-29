"use client";

import { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";

export default function InteractiveCursor() {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    useEffect(() => {
        const updateMousePosition = (e) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };

        const handleMouseOver = (e) => {
            if (
                e.target.tagName.toLowerCase() === "button" ||
                e.target.tagName.toLowerCase() === "a" ||
                e.target.closest("button") ||
                e.target.closest("a") ||
                e.target.closest(".hoverable")
            ) {
                setIsHovering(true);
            } else {
                setIsHovering(false);
            }
        };

        window.addEventListener("mousemove", updateMousePosition);
        window.addEventListener("mouseover", handleMouseOver);

        return () => {
            window.removeEventListener("mousemove", updateMousePosition);
            window.removeEventListener("mouseover", handleMouseOver);
        };
    }, []);

    // Smooth springing for the trailing cursor
    const springConfig = { damping: 25, stiffness: 300, mass: 0.5 };
    const cursorX = useSpring(mousePosition.x, springConfig);
    const cursorY = useSpring(mousePosition.y, springConfig);

    // Even smoother, delayed spring for the "tail"
    const tailConfig = { damping: 30, stiffness: 150, mass: 0.8 };
    const tailX = useSpring(mousePosition.x, tailConfig);
    const tailY = useSpring(mousePosition.y, tailConfig);

    // If mobile/touch device, don't render custom cursor
    if (typeof window !== "undefined" && window.matchMedia("(maxWidth: 768px)").matches) {
        return null;
    }

    return (
        <>
            <motion.div
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    backgroundColor: isHovering ? "rgba(37, 99, 235, 0.4)" : "rgba(37, 99, 235, 0.8)",
                    pointerEvents: "none",
                    zIndex: 9999,
                    x: cursorX,
                    y: cursorY,
                    transform: "translate(-50%, -50%)",
                    scale: isHovering ? 2.5 : 1,
                    transition: "scale 0.2s ease, background-color 0.2s ease"
                }}
            />
            <motion.div
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    border: "1px solid rgba(37, 99, 235, 0.3)",
                    pointerEvents: "none",
                    zIndex: 9998,
                    x: tailX,
                    y: tailY,
                    transform: "translate(-50%, -50%)",
                    scale: isHovering ? 1.5 : 1,
                    opacity: isHovering ? 0 : 1,
                    transition: "scale 0.2s ease, opacity 0.2s ease"
                }}
            />
        </>
    );
}
