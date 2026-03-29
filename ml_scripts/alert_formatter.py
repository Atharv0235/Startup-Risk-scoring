def format_alert_message(startup_name, score, alerts, trend=None):
    lines = []

    lines.append(f"🚨 RedThread Alert: {startup_name}")
    lines.append(f"Overall Risk Score: {score}")

    if trend:
        lines.append(
            f"Trend: {trend.get('message', 'N/A')} "
            f"(Δ {trend.get('delta', 0)})"
        )

    lines.append("\nTriggered Alerts:")

    for alert in alerts:
        emoji = "🔴" if alert["level"] == "critical" else "🟠"
        lines.append(f"{emoji} {alert['message']}")
        lines.append(f"→ {alert['action']}")

    return "\n".join(lines)
