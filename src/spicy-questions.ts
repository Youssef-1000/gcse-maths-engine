// Link identifiers published in the numbered 1st Class Maths directory.
// The two unnumbered introductory PDFs are outside the numbered series.
type Entry = [number: number, pdf: string, video: string]
const entries: Entry[] = [
  [1, '9f3fb0_b5a9715cf792498eb04a88bee622dc1a', 'aaJzCPCxoLc'],
  [2, '9f3fb0_68564c4f782849a0a481e46490736472', '520asXJzHLU'],
  [3, '9f3fb0_482eae71a50d457581a50667b32edd5f', 'BfFwZWYVLlM'],
  [4, '9f3fb0_ea9bd8a82f754d5f8523b8fca3805ad9', 'qZm1oD-TjH0'],
  [5, '9f3fb0_9c0f52aeec2846d58daa7bd3b31fe5c5', '1rrijCTJqEw'],
  [6, '9f3fb0_62810abcae7c4ae69814b0ac90c095e3', 'cjX5ZFIigkg'],
  [7, '9f3fb0_e4b86e50490f4b609aa88f973f936b7f', 'ciOh0oXOS0E'],
  [8, '9f3fb0_dd740b8ca21e4efa8ac611f61a7d4ccc', 'ttGQGLPKVg0'],
  [9, '9f3fb0_96c8a1854a1847cbb1be8a3817743e31', 'LO4MULTQmoo'],
  [10, '9f3fb0_e7a50e3e4d494e0684868fe743492184', 'WZkAXXqugik'],
  [11, '9f3fb0_bd6631dd8c9347d7b3bed5a21393284f', 'M0KxesH7XdQ'],
  [12, '9f3fb0_91ebf0b881f44b8a99200f8a717ae99b', 'f32yq4Y3ITQ'],
  [13, '9f3fb0_aca43ef50e784f25a3c1f3a42883766c', 'xtYHcl0aQXk'],
  [14, '9f3fb0_90500d6a1211431d98417f59d7e10b9b', 'bj7TTnLjXUs'],
  [15, '9f3fb0_eb576aaf7c8445149db2559863b86ea3', 'enfaYjZNrnQ'],
  [16, '9f3fb0_b944513a1c454d1684c0a3f4ccebad13', '9Lk878DP-xE'],
  [17, '9f3fb0_29ea947fbfef4d2a8fcc90f1e3147178', 'DY-AxBIMWl0'],
  [18, '9f3fb0_f0c151858d074e24bf8afde81670ae61', 'RGO6yrcNRYw'],
  [19, '9f3fb0_9ebc338278ae41ddb4dbf1372484880e', 'K_yKFZlr28c'],
  [20, '9f3fb0_919837ca4ff343c38023c5db709100de', 'w4kENS0tT1w'],
  [21, '9f3fb0_216456c6f9ee46b288185e104f49e755', 'rPuuVk6HZKY'],
  [22, '9f3fb0_8c54f6a6360648fc88bb6f328cdaab58', '1QoWTYGeqCE'],
  [23, '9f3fb0_98aabe808a1f4253ae53d455cbcb349b', 'xbHRihRSVsM'],
  [24, '9f3fb0_6b063f10539943bdbb5c8b84490c4da3', 'VF-vFEKrND0'],
  [25, '9f3fb0_45121c2bc73f411982adb4b52e47554b', 'u-oDqG_mGaM'],
  [26, '9f3fb0_6420bae060ae43e4be0f48a47c1e3414', 'yl9ULigprN4'],
  [27, '9f3fb0_e7b11e52d111489589788d89f1b49bbe', 'FupEUXo5uV8'],
  [28, '9f3fb0_65f0ceba1e944ba687fbca71262e388f', '_jcsXsi_yQ4'],
  [29, '9f3fb0_d6d877896e234ec5af112d126a28961c', '5D51q1x9of4'],
  [30, '9f3fb0_8b12f1755878425bb800d1fbf7836e74', 'jt4UZBGl45M'],
  [31, '9f3fb0_17a29d4f96f44e4c8d4c30bc60fdb293', 'UBB_l2W9V7g'],
  [32, '9f3fb0_a30f2a53c4da4aecbaca0c9f1ef220d0', 'UysxBvsDlFA'],
]

export const spicyQuestions = entries.map(([number, pdf, video]) => ({
  number,
  question: 'https://www.1stclassmaths.com/_files/ugd/' + pdf + '.pdf',
  solution: 'https://www.youtube.com/watch?v=' + video,
}))
