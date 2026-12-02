import time

samples_buffer = [{'timestamp': 0, 'data': 'initialized'}]

def main():
    print('--- ErgoAI Vision System - Démarrage ---')
    print(f'Buffer initialisé avec {len(samples_buffer)} sample.')
    try:
        while True:
            print('Analyse en cours... (Ctrl+C pour arrêter)')
            time.sleep(2)
    except KeyboardInterrupt:
        print('Arrêt du système.')

if __name__ == '__main__':
    main()
