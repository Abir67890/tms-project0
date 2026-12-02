import os
def run_calibration():
    target_path = os.path.join(r'D:\ErgoAI_TMS\cockpit', 'calibration.txt')
    ratio = 0.2 
    with open(target_path, 'w') as f:
        f.write(str(ratio))
    print(f'Fichier généré : {target_path}')
if __name__ == '__main__':
    run_calibration()
