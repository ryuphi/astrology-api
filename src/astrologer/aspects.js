const ASPECTS = {
  0: 'conjunction',
  30: 'semisextile',
  60: 'sextile',
  90: 'quadrature',
  120: 'trigone',
  150: 'quincunx',
  180: 'opposition'
}

// HUBER ORBS... but mars and jupiter modified...
const DEFAULT_ORBS = {
  luminary: {
    0: 10,
    30: 3,
    60: 5,
    90: 6,
    120: 8,
    150: 5,
    180: 10
  },
  personal: {
    0: 7,
    30: 2,
    60: 4,
    90: 5,
    120: 6,
    150: 2,
    180: 7
  },
  social: {
    0: 6,
    30: 1.5,
    60: 3,
    90: 4,
    120: 5,
    150: 3,
    180: 6
  },
  transpersonal: {
    0: 5,
    30: 1,
    60: 2,
    90: 3,
    120: 4,
    150: 2,
    180: 5
  },
  other: {
    0: 5,
    30: 1,
    60: 2,
    90: 3,
    120: 4,
    150: 2,
    180: 5
  }
}

// Shortest angular distance between two longitudes, always in [0, 180].
const angularDistance = (firstLongitude, secondLongitude) => {
  const diff = Math.abs(firstLongitude - secondLongitude) % 360
  return diff > 180 ? 360 - diff : diff
}

// Finds the aspect closest to exact whose orb (for either planet) covers the
// distance between both planets. The orb is applied in full on each side of the
// exact angle (e.g. a 10° conjunction orb covers 0° to 10°).
const calculateAspect = (first, second, firstOrbs = {}, secondOrbs = {}) => {
  const distance = angularDistance(
    first.position.longitude,
    second.position.longitude
  )

  return Object.keys(ASPECTS).reduce((best, angle) => {
    const deviation = Math.abs(distance - parseFloat(angle))
    const existFirst = firstOrbs[angle] !== undefined && deviation <= firstOrbs[angle]
    const existSecond = secondOrbs[angle] !== undefined && deviation <= secondOrbs[angle]

    if (!existFirst && !existSecond) {
      return best
    }

    if (best && best.deviation <= deviation) {
      return best
    }

    return { angle, deviation, existFirst, existSecond }
  }, undefined)
}

const aspect = (first, second, orbs) => {
  if (orbs === undefined) {
    orbs = { ...DEFAULT_ORBS }
  }

  const found = calculateAspect(first, second, orbs[first.type], orbs[second.type])

  if (!found) {
    return undefined
  }

  const direction = found.existFirst && found.existSecond ? 'bidirectional' : 'unidirectional'

  return {
    name: ASPECTS[found.angle],
    direction,
    first: {
      name: first.name,
      exist: found.existFirst
    },
    second: {
      name: second.name,
      exist: found.existSecond
    }
  }
}

const aspects = (planets) => {
  return Object.keys(planets).reduce((acc, planetKey) => {
    acc[planetKey] = []

    Object.values(planets).filter((p) => p.name !== planetKey).forEach((p) => {
      if (!acc[p.name]) {
        const aspectsFounds = aspect(planets[planetKey], p)
        if (aspectsFounds) {
          acc[planetKey].push(aspectsFounds)
        }
      }
    })

    return acc
  }, {})
}

module.exports = {
  aspect,
  aspects
}
