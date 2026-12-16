export const fireLandscapes = {
  离火: { skyId: 5, spread: 1.47, height: 0.81, fog: '#c36344', mist: '#ff9d56', density: 0.38, moon: [6, 21, 19],
    sky: ['#ff9944', '#2a1128', '#ff7e20'], water: '#42202a', rock: '#38182b' },
  真火: { skyId: 6, spread: 1.27, height: 0.92, fog: '#bb6b64', mist: '#edbcbc', density: 0.59, moon: [-19, 21, 12],
    sky: ['#e68352', '#171c56', '#fb7c46'], water: '#413568', rock: '#3d2443' },
  并火: { skyId: 7, spread: 1.16, height: 1.2, fog: '#702531', mist: '#cc3942', density: 0.38, moon: [7, 19, 27],
    sky: ['#d12d1a', '#120e23', '#f62606'], water: '#290f20', rock: '#200f1d' },
  牡火: { skyId: 8, spread: 1.05, height: 1.42, fog: '#7e3924', mist: '#fa913d', density: 0.32, moon: [0, 8, 9],
    sky: ['#e45e22', '#160e1b', '#fc6c09'], water: '#311c20', rock: '#31161a' },
  灴火: { skyId: 9, spread: 1.58, height: 0.69, fog: '#a93618', mist: '#ff7330', density: 0.46, moon: [-17, 14, 18],
    sky: ['#ff6126', '#310d18', '#ff4204'], water: '#4d1914', rock: '#321216' },
};

export function fireMountains({ i, variation }) {
  return { visible: i !== 7 && i !== 9 && i !== 10, height: 0.62 + variation * 0.74 };
}
