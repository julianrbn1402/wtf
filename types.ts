
export type Shift = 'Shift 1' | 'Shift 2';
export type Material = 'ON Kat. 1' | 'ON/Daywork Kat. 2' | 'MD/Daywork';

export interface ReportEntry {
  id: string;
  tanggal: string;
  shift: Shift;
  waktu: string;
  unit: string;
  material: Material;
  jumlahRitase: number;
  hmAwal: number;
  hmAkhir: number;
  selisihHM: number;
  lamaDelay: number;
  productivity: number;
  delayWaitEquipment: string;
  problemProductivity: string;
}