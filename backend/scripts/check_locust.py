import argparse
import csv
import sys
from pathlib import Path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--prefix', default='load-results')
    parser.add_argument('--p95-ms', type=float, default=500.0)
    parser.add_argument('--max-fail-percent', type=float, default=1.0)
    args = parser.parse_args()

    stats_path = Path(f'{args.prefix}_stats.csv')
    if not stats_path.exists():
        print(f'No se encontró {stats_path}')
        return 1

    with stats_path.open(newline='', encoding='utf-8') as archivo:
        filas = list(csv.DictReader(archivo))

    agregada = next(
        (fila for fila in filas if fila.get('Name') == 'Aggregated'),
        None,
    )
    if agregada is None:
        print('No se encontró la fila Aggregated en el CSV de Locust.')
        return 1

    p95 = float(agregada['95%'])
    request_count = int(float(agregada['Request Count']))
    failure_count = int(float(agregada['Failure Count']))
    failure_percent = (
        (failure_count / request_count) * 100 if request_count else 0.0
    )

    print(f'p95: {p95:.0f} ms (umbral {args.p95_ms:.0f} ms)')
    print(
        f'Fallos: {failure_count}/{request_count} '
        f'({failure_percent:.2f}%, umbral {args.max_fail_percent:.2f}%)'
    )

    if p95 > args.p95_ms:
        print('Fallo: p95 supera el umbral.')
        return 1
    if failure_percent > args.max_fail_percent:
        print('Fallo: tasa de errores supera el umbral.')
        return 1

    print('Rendimiento dentro de los umbrales.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
