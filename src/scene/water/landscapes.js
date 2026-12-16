export const waterLandscapes = {
  坎水: { skyId: 0, spread: 1, height: 1, fog: '#547a82', mist: '#9ac2b9', moon: [2.5, 24.5, 11], density: 0.39,
    narrowMoonX: 0, nearMist: 1, particles: 1, birdScale: 1, temple: true, templeX: [7.25, 10.5], boat: true },
  府水: { skyId: 1, spread: 1.38, height: 0.44, fog: '#71859f', mist: '#d0ddea', moon: [-8, 20, 8], density: 0.26,
    narrowMoonX: 8, sky: ['#f6baa1', '#122238', '#ffaf6f'], water: '#324970', rock: '#1a283f' },
  合水: { skyId: 2, spread: 1.74, height: 0.38, fog: '#3b6a81', mist: '#96c1cd', moon: [-11, 23, 9], density: 0.2,
    narrowMoonX: 8, sky: ['#95c8d9', '#031b40', '#98dbff'], water: '#034859', rock: '#0b273e' },
  牝水: { skyId: 3, spread: 0.96, height: 1.4, fog: '#425378', mist: '#8298bb', moon: [2, 21, 9], density: 0.36,
    narrowMoonX: 2, particles: 1, birds: false, fireflies: '#71ffd2',
    sky: ['#729fbe', '#0e1437', '#7bbbea'], water: '#0b414c', rock: '#1a233b' },
  渌水: { skyId: 4, spread: 1.33, height: 0.65, fog: '#708376', mist: '#9db6a3', moon: [9, 15, 11], density: 0.29,
    narrowMoonX: 6, sky: ['#ef8859', '#12283c', '#ff6837'], water: '#154232', rock: '#123931' },
};

export function waterMountains({ dao, i, side, variation }) {
  if (dao === '府水') return { visible: i !== 7 && i !== 9, height: 0.65 + variation * 0.62, width: 1.22, snow: 0.67 };
  if (dao === '合水') return {
    visible: i >= 2 && i !== 7 && i !== 9 && i !== 10 && i !== 12,
    height: side === 1 ? 0.55 + variation * 0.96 : 0.3 + variation * 0.5,
  };
  if (dao === '渌水') return { width: 0.77, height: i <= 1 ? 0.48 : 0.52 + variation * 0.81 };
  return {};
}
