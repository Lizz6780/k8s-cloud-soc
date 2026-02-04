MITRE_MAP = {
    "Terminal shell in container": {
        "tactic": "Execution",
        "technique": "T1059",
        "name": "Command and Scripting Interpreter",
        "risk": 60
    },
    "Drop and execute new binary in container": {
        "tactic": "Execution",
        "technique": "T1106",
        "name": "Native API",
        "risk": 90
    }
}

SEVERITY_BASE_SCORE = {
    "Notice": 40,
    "Warning": 60,
    "Critical": 90
}
