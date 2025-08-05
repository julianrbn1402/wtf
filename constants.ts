
import { Shift, Material } from './types';

export const SHIFT_TIMES: Record<Shift, string[]> = {
  'Shift 1': [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', 
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
  ],
  'Shift 2': [
    '18:00', '19:00', '20:00', '21:00', '22:00', '23:00', 
    '00:00', '01:00', '02:00', '03:00', '04:00', '05:00'
  ],
};

export const MATERIAL_CONFIG: Record<Material, { ritaseFactor: number; productivityTarget: number }> = {
  'ON Kat. 1': {
    ritaseFactor: 41,
    productivityTarget: 540,
  },
  'ON/Daywork Kat. 2': {
    ritaseFactor: 41,
    productivityTarget: 486,
  },
  'MD/Daywork': {
    ritaseFactor: 24.6,
    productivityTarget: 324,
  },
};
