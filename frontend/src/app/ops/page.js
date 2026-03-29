"use client";
import { useEffect } from "react";

export default function OpsPage() {
  useEffect(() => {
    window.location.href = "/ops-dashboard.html";
  }, []);
  return null;
}
