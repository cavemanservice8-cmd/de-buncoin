import {
  INITIAL_GRID,
  PAYLINES,
  SYMBOL_ORDER,
  SYMBOLS,
  type SymbolId,
  type WinningLine,
} from '../types/slot';

const intFormatter = new Intl.NumberFormat('nl-NL', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * Formats virtual Buncoin amounts as exact whole integers in Dutch notation.
 */
export function formatPoints(amount: number, showUnit = true): string {
  const formatted = intFormatter.format(Math.round(amount));
  return showUnit ? `${formatted} Buncoin` : formatted;
}

/**
 * Formats whole integer Buncoin values for the marquee LED counter.
 */
export function formatWholePoints(amount: number, unit = 'Buncoin'): string {
  const formatted = intFormatter.format(Math.round(amount));
  return unit ? `${formatted} ${unit}` : formatted;
}

const TOTAL_WEIGHT = SYMBOL_ORDER.reduce(
  (sum, id) => sum + SYMBOLS[id].weight,
  0,
);

export function pickRandomSymbol(): SymbolId {
  let roll = Math.random() * TOTAL_WEIGHT;
  for (const id of SYMBOL_ORDER) {
    roll -= SYMBOLS[id].weight;
    if (roll <= 0) {
      return id;
    }
  }
  return 'voerbak';
}

export function generateReelGrid(): SymbolId[][] {
  return Array.from({ length: 5 }, () =>
    Array.from({ length: 3 }, () => pickRandomSymbol()),
  );
}

export function generateSpinStrip(length: number): SymbolId[] {
  return Array.from({ length }, () => pickRandomSymbol());
}

/**
 * Evaluates all 18 paylines left-to-right for 3, 4, or 5 matching symbols.
 * Rounds payouts cleanly to whole or half points.
 */
export function evaluateGrid(
  grid: SymbolId[][],
  bet: number,
): { winningLines: WinningLine[]; totalWin: number; isJackpotHit: boolean } {
  const winningLines: WinningLine[] = [];
  let totalWin = 0;
  let isJackpotHit = false;

  for (const line of PAYLINES) {
    const firstSymbol = grid[0][line.rows[0]];
    let count = 1;
    for (let reel = 1; reel < 5; reel++) {
      if (grid[reel][line.rows[reel]] === firstSymbol) {
        count++;
      } else {
        break;
      }
    }

    if (count >= 3) {
      const symbolDef = SYMBOLS[firstSymbol];
      const multiplier =
        count === 5
          ? symbolDef.payouts[5]
          : count === 4
            ? symbolDef.payouts[4]
            : symbolDef.payouts[3];

      const payout = Math.round(bet * multiplier);
      totalWin += payout;

      if (firstSymbol === 'seven' && count === 5) {
        isJackpotHit = true;
      }

      winningLines.push({
        lineId: line.id,
        symbol: firstSymbol,
        count,
        payout,
        color: line.color,
        positions: Array.from({ length: count }, (_, reel) => ({
          reel,
          row: line.rows[reel],
        })),
      });
    }
  }

  return { winningLines, totalWin, isJackpotHit };
}

export function cloneInitialGrid(): SymbolId[][] {
  return INITIAL_GRID.map((col) => [...col]);
}
