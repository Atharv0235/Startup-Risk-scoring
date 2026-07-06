import requests
from datetime import datetime
import random

def get_behavioral_metrics(slack_token: str):
    """
    Connects to Slack API to calculate burnout and stability scores.
    Demo/Test Mode: if slack_token == 'demo', generates realistic mock data.
    """
    if slack_token == "demo":
        return {
            "burnout_score": 0.85,
            "stability_score": 0.40
        }

    # REAL INTEGRATION via Slack API
    headers = {
        "Authorization": f"Bearer {slack_token}",
        "Content-Type": "application/json"
    }

    try:
        # 1. Fetch channels to find 'general' or active channels
        channels_res = requests.get("https://slack.com/api/conversations.list", headers=headers)
        if not channels_res.ok or not channels_res.json().get("ok"):
            print("Slack API Error: Could not fetch channels.")
            return {"burnout_score": 0.5, "stability_score": 0.5}

        # For demo purposes, we usually sum up after-hours messages across channels.
        # Here we simulate fetching history of the first channel provided by the API:
        channels = channels_res.json().get("channels", [])
        if not channels:
            return {"burnout_score": 0.5, "stability_score": 0.5}

        channel_id = channels[0]["id"]
        
        # 2. Fetch recent messages
        params = {"channel": channel_id, "limit": 100}
        history_res = requests.get("https://slack.com/api/conversations.history", headers=headers, params=params)
        
        if not history_res.ok or not history_res.json().get("ok"):
            return {"burnout_score": 0.5, "stability_score": 0.5}

        messages = history_res.json().get("messages", [])
        
        # 3. Calculate Burnout (messages sent after 8 PM or on weekends)
        out_of_hours = 0
        total_messages = 0

        for msg in messages:
            if "user" in msg:
                total_messages += 1
                ts = float(msg.get("ts", 0))
                msg_time = datetime.fromtimestamp(ts)
                
                # Check if weekend (5,6) or hour > 20 (8 PM) or hour < 6 (6 AM)
                if msg_time.weekday() >= 5 or msg_time.hour >= 20 or msg_time.hour < 6:
                    out_of_hours += 1

        if total_messages == 0:
            return {"burnout_score": 0.5, "stability_score": 0.5}

        burnout_ratio = out_of_hours / total_messages
        
        # Normalize: if > 30% of messages are out of hours, burnout is 1.0 (Critical)
        burnout_score = min(burnout_ratio / 0.30, 1.0)
        
        # Stability is roughly inverse of burnout in this simple heuristic
        stability_score = 1.0 - burnout_score + 0.1
        stability_score = max(0.0, min(stability_score, 1.0))

        return {
            "burnout_score": round(burnout_score, 2),
            "stability_score": round(stability_score, 2)
        }

    except Exception as e:
        print(f"Slack Integration Error: {e}")
        return {"burnout_score": 0.5, "stability_score": 0.5}
