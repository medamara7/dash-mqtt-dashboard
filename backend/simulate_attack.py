from backend.feature_pipeline import pipeline_instance

def trigger_simulation(attack_type, duration_seconds=10):
    valid_attacks = ['DDOS', 'BRUTEFORCE', 'PORT_SCAN']
    if attack_type.upper() in valid_attacks:
        pipeline_instance.trigger_attack_simulation(attack_type.upper(), duration_seconds=duration_seconds)
        return {
            'success': True,
            'message': f"Triggered simulated {attack_type.upper()} attack for {duration_seconds} seconds."
        }
    return {
        'success': False,
        'message': f"Invalid attack type. Must be one of {valid_attacks}"
    }
