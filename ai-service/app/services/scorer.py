def calculate_score(issues):
    # Start with a perfect score of 100
    base_score = 100
    
    # Deduct points based on the severity of issues
    for issue in issues:
        severity = issue.get("severity")
        if severity == "High":
            base_score -= 30
        elif severity == "Medium":
            base_score -= 15
        elif severity == "Low":
            base_score -= 5
            
    # Ensure score doesn't drop below 0
    final_score = max(0, base_score)
    
    return final_score