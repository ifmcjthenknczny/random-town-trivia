#!/usr/bin/env python3
import argparse
import csv
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Filter CSV columns WOJ and NAZWA."
    )
    parser.add_argument(
        "--input",
        "-i",
        default="app/data/SIMC_Urzedowy_2026-04-10.csv",
        help="Path to input CSV file",
    )
    parser.add_argument(
        "--output",
        "-o",
        default="app/data/SIMC_Urzedowy_2026-04-10_WOJ_NAZWA.csv",
        help="Path to output CSV file",
    )
    args = parser.parse_args()

    input_path = Path(args.input)
    output_path = Path(args.output)

    with input_path.open("r", encoding="utf-8-sig", newline="") as src, output_path.open(
        "w", encoding="utf-8", newline=""
    ) as dst:
        reader = csv.DictReader(src, delimiter=";")
        writer = csv.DictWriter(dst, fieldnames=["WOJ", "NAZWA"], delimiter=";")
        writer.writeheader()

        for row in reader:
            writer.writerow({"WOJ": row.get("WOJ", ""), "NAZWA": row.get("NAZWA", "")})

    print(f"Saved filtered CSV to: {output_path}")


if __name__ == "__main__":
    main()
