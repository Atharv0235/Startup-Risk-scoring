def analyze_trend(history):
    """
    history: list of (timestamp, score)
    """
    if len(history) < 2:
        return {
            "trend": "insufficient_data",
            "delta": 0,
            "message": "Not enough history yet"
        }

    start_score = history[0][1]
    end_score = history[-1][1]
    delta = round(end_score - start_score, 2)

    if delta > 15:
        trend = "rapid_increase"
        msg = "Risk accelerating rapidly"
    elif delta > 5:
        trend = "increasing"
        msg = "Risk increasing steadily"
    elif delta < -10:
        trend = "rapid_decrease"
        msg = "Risk improving significantly"
    elif delta < -3:
        trend = "decreasing"
        msg = "Risk improving"
    else:
        trend = "stable"
        msg = "Risk relatively stable"

    return {
        "trend": trend,
        "delta": delta,
        "message": msg
    }
