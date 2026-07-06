import requests
from datetime import datetime

def get_execution_velocity(github_token: str, repo_owner: str, repo_name: str):
    """
    Calculates execution_velocity (0 to 1) by measuring how fast Pull Requests are merged.
    """
    headers = {
        "Authorization": f"token {github_token}",
        "Accept": "application/vnd.github.v3+json"
    }
    
    url = f"https://api.github.com/repos/{repo_owner}/{repo_name}/pulls?state=closed&per_page=30"
    
    try:
        response = requests.get(url, headers=headers)
        if response.status_code != 200:
            print(f"GitHub API Error: {response.status_code}")
            return 0.5 # Return a neutral score on failure

        prs = response.json()
        if not prs:
            return 0.1 # No PRs means terrible velocity

        total_hours = 0
        merged_count = 0

        for pr in prs:
            if pr.get("merged_at"):
                created = datetime.strptime(pr["created_at"], "%Y-%m-%dT%H:%M:%SZ")
                merged = datetime.strptime(pr["merged_at"], "%Y-%m-%dT%H:%M:%SZ")
                
                duration = merged - created
                total_hours += duration.total_seconds() / 3600
                merged_count += 1

        if merged_count == 0:
            return 0.2 # Lots of closed PRs but none merged is a bad sign

        avg_merge_time_hours = total_hours / merged_count

        # Convert to a 0.0 - 1.0 score for the RedThread ML Model
        # Assuming an average merge time of < 12 hours is perfect (1.0)
        # Assuming an average merge time of > 168 hours (1 week) is terrible (0.0)
        
        if avg_merge_time_hours <= 12:
            score = 1.0
        elif avg_merge_time_hours >= 168:
            score = 0.0
        else:
            # Linear scaling between 12 and 168 hours
            score = 1.0 - ((avg_merge_time_hours - 12) / (168 - 12))

        return round(score, 2)

    except Exception as e:
        print(f"GitHub Integration Error: {e}")
        return 0.5