// Six common Indonesian-market cars. Scale: 20 px = 1 m.
// `accent` is a hex int used as the inner-stripe color on the line-art body.
// `roofRatio` controls the cabin block proportion relative to body length.
// `frontOverhang` (px) sets where the front axle sits, measured from the front bumper.
// FWD cars (everything but the Innova) typically have a longer front overhang than rear
// because of the engine bay. The Innova is RWD so its overhangs are roughly balanced.
// rearOverhang is implicit:  bodyL - wheelbase - frontOverhang.

export const CARS = [
  {
    id: 'ignis',
    brand: 'Suzuki',
    name: 'Ignis',
    type: 'small SUV',
    lengthM: 3.70, widthM: 1.69, wheelbaseM: 2.43,
    bodyL: 74, bodyW: 34, wheelbase: 49,
    frontOverhang: 15,    // 0.74 m → front axle 15 px back from nose; rear OH = 10 px
    accent: 0xff8a3d,
    roofRatio: 0.58,
    note: 'Tightest turn — great for narrow lots',
  },
  {
    id: 'brio',
    brand: 'Honda',
    name: 'Brio',
    type: 'hatchback',
    lengthM: 3.82, widthM: 1.68, wheelbaseM: 2.41,
    bodyL: 76, bodyW: 34, wheelbase: 48,
    frontOverhang: 17,    // 0.83 m → rear OH = 11 px (very short rear)
    accent: 0xd64545,
    roofRatio: 0.50,
    note: 'Tight turn, low silhouette',
  },
  {
    id: 'sigra',
    brand: 'Daihatsu',
    name: 'Sigra',
    type: 'mini-MPV',
    lengthM: 4.07, widthM: 1.66, wheelbaseM: 2.53,
    bodyL: 81, bodyW: 33, wheelbase: 51,
    frontOverhang: 17,    // 0.83 m → rear OH = 13 px
    accent: 0x4f6cff,
    roofRatio: 0.60,
    note: 'Compact MPV, easy to maneuver',
  },
  {
    id: 'avanza',
    brand: 'Toyota',
    name: 'Avanza',
    type: 'MPV',
    lengthM: 4.40, widthM: 1.73, wheelbaseM: 2.75,
    bodyL: 88, bodyW: 35, wheelbase: 55,
    frontOverhang: 18,    // 0.92 m → rear OH = 15 px
    accent: 0xc8c8c8,
    roofRatio: 0.62,
    note: 'Family MPV, wider turn',
  },
  {
    id: 'xpander',
    brand: 'Mitsubishi',
    name: 'Xpander',
    type: 'MPV',
    lengthM: 4.48, widthM: 1.75, wheelbaseM: 2.78,
    bodyL: 90, bodyW: 35, wheelbase: 56,
    frontOverhang: 19,    // 0.93 m → rear OH = 15 px
    accent: 0x6cf0ff,
    roofRatio: 0.61,
    note: 'Long body, watch the corners',
  },
  {
    id: 'innova',
    brand: 'Toyota',
    name: 'Innova',
    type: 'large MPV',
    lengthM: 4.74, widthM: 1.83, wheelbaseM: 2.75,
    bodyL: 95, bodyW: 37, wheelbase: 55,
    frontOverhang: 20,    // 0.98 m → rear OH = 20 px (RWD, balanced)
    accent: 0xe6c84a,
    roofRatio: 0.63,
    note: 'Largest — the brag run for tight bays',
  },
];
