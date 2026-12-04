import courtyard from '../assets/scenery/courtyard.webp';
import court from '../assets/scenery/court.webp';
import canal from '../assets/scenery/canal.webp';
import workshop from '../assets/scenery/workshop.webp';
import snow from '../assets/scenery/snow.webp';
import observatory from '../assets/scenery/observatory.webp';
import brick from '../assets/scenery/brick.webp';
import track from '../assets/scenery/track.webp';
import stone from '../assets/scenery/stone.webp';
import ice from '../assets/scenery/ice.webp';

export const SCENERY = {
  courtyard: { name: '档案馆夜庭', photo: courtyard, surface: brick, edge: '#c8a777',
    tint: '#243b3c' },
  court: { name: '午夜球场', photo: court, surface: track, edge: '#efc497',
    tint: '#443342' },
  canal: { name: '水渠石桥', photo: canal, surface: stone, edge: '#add5d1',
    tint: '#23464d' },
  workshop: { name: '雨夜维修站', photo: workshop, surface: stone, edge: '#e2c685',
    tint: '#334252' },
  snow: { name: '雪夜山门', photo: snow, surface: ice, edge: '#d1e5f0',
    tint: '#3d5475' },
  observatory: { name: '银河观测台', photo: observatory, surface: stone, edge: '#d4caed',
    tint: '#38384f' },
};

export type SceneryId = keyof typeof SCENERY;

const levelScenery: Record<number, SceneryId> = {
  1: 'courtyard', 2: 'canal', 3: 'courtyard', 4: 'court', 5: 'observatory',
  6: 'courtyard', 7: 'snow', 8: 'canal', 9: 'workshop', 10: 'observatory',
  11: 'court', 12: 'workshop', 13: 'snow', 14: 'courtyard', 15: 'observatory',
  16: 'court', 17: 'observatory', 18: 'canal', 19: 'snow', 20: 'courtyard',
};

export function sceneryForLevel(id: number): SceneryId {
  return levelScenery[id] ?? 'courtyard';
}
