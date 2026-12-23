import pena1 from '@/assets/tekstur/pena1.png'
import pena2 from '@/assets/tekstur/pena2.png'
import pena3 from '@/assets/tekstur/pena3.png'
import pena4 from '@/assets/tekstur/pena4.png'
import pena5 from '@/assets/tekstur/pena5.png'
export type GrainMaskKind = 'felt' | 'marker' | 'graphite' | 'waxy' | 'stamp'

export interface GrainTile {
  uri: string
  size: number
  density: number
  css: number
  bytes: number
  mean: number
}

export const GRAIN_TILES: Record<GrainMaskKind, GrainTile> = {
  felt: {
    uri: pena1,
    size: 224,
    density: 2,
    css: 112,
    bytes: 14622,
    mean: 0.897,
  },
  marker: {
    uri: pena2,
    size: 256,
    density: 2,
    css: 128,
    bytes: 19041,
    mean: 0.932,
  },
  graphite: {
    uri: pena3,
    size: 224,
    density: 2,
    css: 112,
    bytes: 13207,
    mean: 0.866,
  },
  waxy: {
    uri: pena4,
    size: 224,
    density: 2,
    css: 112,
    bytes: 10023,
    mean: 0.931,
  },
  stamp: {
    uri: pena5,
    size: 320,
    density: 2,
    css: 160,
    bytes: 12359,
    mean: 0.928,
  },
}
