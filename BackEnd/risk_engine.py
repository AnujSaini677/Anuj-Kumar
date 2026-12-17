SEVERITY_SCORES = {
    "Low": 2,
    "Medium": 4,
    "High": 7,
    "Critical": 10,
}


def calculate_risk(node_risk, event_severity):
    """
    Calculate a risk score using node risk and event severity.

    Node risk: 1 to 10
    Event severity: Low, Medium, High, Critical
    """
    severity_score = SEVERITY_SCORES.get(event_severity, 0)
    score = (node_risk * 0.4) + (severity_score * 0.6)
    return round(score, 2)


def get_risk_level(score):
    """Map a numeric risk score (0-10) to a threat level label."""
    if score >= 8:
        return "Critical"
    if score >= 6:
        return "High"
    if score >= 3:
        return "Medium"
    return "Low"
