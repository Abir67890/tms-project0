def get_active_operator(detection_results, workspace_roi):
    # detection_results : liste des personnes détectées avec leurs coordonnées
    # workspace_roi : masque de la zone de travail
    active_op = None
    max_overlap = 0
    
    for person in detection_results:
        # Calculer le recouvrement entre la personne et la zone de travail
        overlap = calculate_iou(person.bbox, workspace_roi)
        if overlap > max_overlap:
            max_overlap = overlap
            active_op = person
            
    return active_op # Retourne uniquement l'opérateur concerné
