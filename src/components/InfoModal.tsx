import React, { useState } from 'react';
import { X } from 'lucide-react';
import { PAYLINES, SYMBOL_ORDER, SYMBOLS } from '../types/slot';
import { formatPoints } from '../utils/format';
import { SlotSymbol } from './SlotSymbol';

interface InfoModalProps {
  open: boolean;
  currentBet: number;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ open, currentBet, onClose }) => {
  const [tab, setTab] = useState<'paytable' | 'paylines'>('paytable');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[86dvh] flex flex-col rounded-2xl border-2 border-[#f5c038] shadow-[0_24px_60px_rgba(0,0,0,0.9)] overflow-hidden"
        style={{
          background:
            'linear-gradient(180deg, #2d0d4e 0%, #1a0630 100%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-amber-300/25 bg-black/25">
          <h2
            id="info-modal-title"
            className="text-lg sm:text-xl font-bold tracking-wide text-amber-200"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Spelregels & Uitbetalingen
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluiten"
            className="flex items-center justify-center w-9 h-9 rounded-lg text-amber-100 hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="flex items-center gap-1.5 px-5 pt-3 pb-2">
          <button
            type="button"
            onClick={() => setTab('paytable')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'paytable'
                ? 'bg-amber-400 text-[#240a00]'
                : 'bg-white/8 text-amber-100/80 hover:bg-white/15'
            }`}
          >
            Uitbetalingstabel
          </button>
          <button
            type="button"
            onClick={() => setTab('paylines')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'paylines'
                ? 'bg-amber-400 text-[#240a00]'
                : 'bg-white/8 text-amber-100/80 hover:bg-white/15'
            }`}
          >
            Winlijnen (18)
          </button>
        </div>

        {/* Scrollable body */}
        <div className="modal-scroll flex-1 overflow-y-auto px-5 py-3">
          {tab === 'paytable' ? (
            <div>
              <p className="text-xs sm:text-sm text-amber-100/75 mb-3">
                Uitbetalingen gelden bij je huidige inzet van{' '}
                <strong className="text-amber-300">{formatPoints(currentBet, true)}</strong> voor 3, 4 of 5 gelijke symbolen vanaf de meest linkse rol naar rechts. Win je op meerdere lijnen tegelijk, dan worden alle lijnwinsten bij elkaar opgeteld.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-amber-300/25 text-[11px] uppercase tracking-wider text-amber-300/85">
                      <th className="py-2 pr-3 font-semibold">Symbool</th>
                      <th className="py-2 px-2 text-right font-semibold">3×</th>
                      <th className="py-2 px-2 text-right font-semibold">4×</th>
                      <th className="py-2 pl-2 text-right font-semibold">5×</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-200/10 text-sm">
                    {SYMBOL_ORDER.map((id) => {
                      const def = SYMBOLS[id];
                      return (
                        <tr key={id} className="hover:bg-white/5 transition-colors">
                          <td className="py-2 pr-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 shrink-0 rounded-lg bg-[#240a3d] p-1 border border-amber-300/20">
                                <SlotSymbol symbol={id} />
                              </div>
                              <div>
                                <div className="font-semibold text-amber-50 leading-tight">
                                  {def.name}
                                </div>
                                {id === 'seven' && (
                                  <div className="text-[11px] text-amber-300/90">
                                    5× op één lijn = Hoofdprijs bonus
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums text-amber-100/90 whitespace-nowrap">
                            <div>{formatPoints(currentBet * def.payouts[3], true)}</div>
                            <div className="text-[11px] text-amber-200/55">{def.payouts[3]}×</div>
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums text-amber-100/90 whitespace-nowrap">
                            <div>{formatPoints(currentBet * def.payouts[4], true)}</div>
                            <div className="text-[11px] text-amber-200/55">{def.payouts[4]}×</div>
                          </td>
                          <td className="py-2 pl-2 text-right tabular-nums font-semibold text-amber-300 whitespace-nowrap">
                            <div>{formatPoints(currentBet * def.payouts[5], true)}</div>
                            <div className="text-[11px] text-amber-200/65">{def.payouts[5]}×</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-xs sm:text-sm text-amber-100/75 mb-3">
                Alle 18 winlijnen zijn altijd actief. Combinaties tellen van de meest linkse rol naar rechts. Beweeg over een genummerde cirkel naast de rollen om een lijn direct te bekijken.
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {PAYLINES.map((line) => (
                  <div
                    key={line.id}
                    className="rounded-lg bg-black/35 border border-amber-300/20 p-2 flex flex-col items-center gap-1.5"
                  >
                    <span
                      className="text-[11px] font-bold tabular-nums leading-none"
                      style={{ color: line.color }}
                    >
                      Lijn {line.id}
                    </span>
                    <div className="grid grid-cols-5 gap-[2px] w-full">
                      {[0, 1, 2].map((row) =>
                        [0, 1, 2, 3, 4].map((reel) => {
                          const active = line.rows[reel] === row;
                          return (
                            <span
                              key={`${line.id}-${row}-${reel}`}
                              className="aspect-square rounded-[2px]"
                              style={{
                                background: active
                                  ? line.color
                                  : 'rgba(255,255,255,0.1)',
                              }}
                            />
                          );
                        }),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Responsible free-to-play note */}
          <p className="mt-4 pt-3 border-t border-amber-200/15 text-[11px] sm:text-xs text-amber-100/65 leading-relaxed">
            <strong className="text-amber-300">De BunBank:</strong> Gewone winst (zonder Kop of Munt) wordt automatisch bijgeschreven in De BunBank. Gebruik <strong>Opnemen</strong> (10 Bc per klik of vasthouden voor sneller opnemen) om Buncoins terug te zetten naar je speel-Saldo.{' '}
            <strong className="text-amber-300">Kop of Munt & Neem winst:</strong> Na een winnende draai lichten Kop en Munt willekeurig (50% kans) om en om groen op. Raad je goed, dan verdubbelt je winst en kun je doorgokken; klik op <strong>Neem winst</strong> om naar De BunBank te boeken. Heb je buiten Kop of Munt meer dan <strong>100 Bc</strong> op je speel-Saldo, dan laat <strong>Neem winst</strong> het ijzeren muntluik zakken om je munten uit te betalen. Dit spel gebruikt uitsluitend virtuele Buncoin die lokaal in je browser worden bewaard. Er kan geen echt geld worden ingezet of gewonnen.
          </p>
        </div>

        {/* Footer button */}
        <div className="flex justify-end px-5 py-3 border-t border-amber-300/20 bg-black/25">
          <button
            type="button"
            onClick={onClose}
            className="btn-gold-gloss px-5 py-2 rounded-lg text-sm font-bold text-[#2b1500] cursor-pointer"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
