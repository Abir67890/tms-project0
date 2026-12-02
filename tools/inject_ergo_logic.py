import os

target_file = r'D:\ErgoAI_TMS\cockpit\src\modules\quality-ergonomics-sbm\QEIUltraGuardMode.jsx'
alert_logic = '''
// --- LOGIQUE ALERTE ERGONOMIQUE ---
const CALIBRATION_RATIO = 0.2; 
const SAFETY_THRESHOLD_CM = 40;

function checkErgoAlert(pixelDistance) {
  const physicalDistance = pixelDistance * CALIBRATION_RATIO;
  return {
    isSafe: physicalDistance >= SAFETY_THRESHOLD_CM,
    distanceCm: physicalDistance.toFixed(1)
  };
}
// ----------------------------------
'''

if os.path.exists(target_file):
    with open(target_file, 'r', encoding='utf-8') as f:
        content = f.read()

    if 'const CALIBRATION_RATIO' not in content:
        # Injection sécurisée après les imports
        new_content = content.replace('import React, { useMemo, useState } from "react";', 'import React, { useMemo, useState } from "react";\n' + alert_logic)
        with open(target_file, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print('SUCCESS: Logique d alerte injectée dans le module.')
    else:
        print('INFO: La logique est déjà présente.')
else:
    print('ERROR: Fichier cible introuvable.')
