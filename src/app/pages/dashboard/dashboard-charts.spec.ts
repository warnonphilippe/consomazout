import { analyze } from '../../core/calc/analysis';
import { buildDemoData } from '../../core/calc/demo-data';
import { dateToDayNumber } from '../../core/calc/time';
import { chartColors } from '../../shared/chart/chart-colors';
import { levelChart } from './dashboard-charts';

type Point = { x: number; y: number };

describe('levelChart', () => {
  // Dernier relevé de la démo vers le 16 octobre ; le graphique est regardé deux mois plus tard.
  const data = buildDemoData(new Date(2026, 9, 18, 20, 28));
  const today = new Date(2026, 11, 18, 12);
  const now = dateToDayNumber(today);
  const analysis = analyze(data, now);
  const config = levelChart(analysis, data.refills, now, {
    historyDays: 365,
    forecastDays: 365,
    profiles: new Set(['history', 'adjusted', 'reference'] as const),
  })(chartColors('light'));
  const points = (label: string): Point[] => (config.data.datasets.find((d) => d.label?.startsWith(label))?.data ?? []) as unknown as Point[];

  it('marque le contenu du jour, et non celui du dernier relevé', () => {
    expect(points("Contenu aujourd'hui")).toEqual([{ x: today.getTime(), y: Math.round(analysis.best!.currentLiters) }]);
    expect(points("Aujourd'hui").every((p) => p.x === today.getTime())).toBe(true);
  });

  it("prolonge le contenu estimé du dernier relevé jusqu'à aujourd'hui", () => {
    const estimated = points('Contenu estimé');
    expect(estimated[0]!.x).toBe(points('Relevés').at(-1)!.x);
    expect(estimated.at(-1)!.x).toBe(today.getTime());
  });

  it("fait démarrer les prévisions aujourd'hui", () => {
    const starts = config.data.datasets.filter((d) => d.label?.startsWith('Prévision')).map((d) => (d.data[0] as unknown as Point).x);
    expect(starts).toEqual([today.getTime(), today.getTime(), today.getTime()]);
  });
});
