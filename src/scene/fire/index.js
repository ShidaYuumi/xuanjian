import { allDao } from '../../data.js';
import { withPerformance } from '../core/spells.js';
import { inscriptions, directions } from './copy.js';
import { fireLandscapes, fireMountains } from './landscapes.js';
import { createFireScenery } from './scenery.js';
import { fireEffects, layoutFireEffect } from './effects.js';

const daos = allDao.filter(dao => dao.group === '五德' && dao.subGroup === '火')
  .map(dao => withPerformance(dao, inscriptions, directions));

export { daos as fireDaos };

export default {
  key: 'fire',
  label: '火德',
  daos,
  landscapes: fireLandscapes,
  createScenery: createFireScenery,
  effects: fireEffects,
  layoutEffect: layoutFireEffect,
  storm: (dao, spell) => spell ? 0.78 : 0,
  mountains: fireMountains,
  rimColor: '#ffba74',
  trees: false,
};
