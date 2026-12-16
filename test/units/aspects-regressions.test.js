const astrologer = require('../../src/astrologer')

const planet = (name, type, longitude) => ({
  name,
  type,
  position: { longitude }
})

describe('Aspect calculation regressions', () => {
  describe('angular distance wraps around the circle', () => {
    it('detects a conjunction across 0°/360°', () => {
      const aspect = astrologer.aspect(
        planet('sun', 'luminary', 355),
        planet('moon', 'luminary', 3)
      )
      expect(aspect.name).toBe('conjunction')
      expect(aspect.direction).toBe('bidirectional')
    })

    it('detects a conjunction across 180°', () => {
      const aspect = astrologer.aspect(
        planet('sun', 'luminary', 175),
        planet('moon', 'luminary', 185)
      )
      expect(aspect.name).toBe('conjunction')
    })

    it('uses the shortest arc when the raw difference is over 180°', () => {
      // 250° - 100° = 150° but the planets sit on opposite sides of 180°
      const aspect = astrologer.aspect(
        planet('sun', 'luminary', 100),
        planet('moon', 'luminary', 250)
      )
      expect(aspect.name).toBe('quincunx')
    })

    it('detects an opposition across 0°/360°', () => {
      const aspect = astrologer.aspect(
        planet('sun', 'luminary', 5),
        planet('moon', 'luminary', 178)
      )
      expect(aspect.name).toBe('opposition')
    })

    it('handles longitudes outside 0°-360°', () => {
      const aspect = astrologer.aspect(
        planet('sun', 'luminary', 725),
        planet('moon', 'luminary', -5)
      )
      expect(aspect.name).toBe('conjunction')
    })
  })

  describe('orbs are applied in full', () => {
    it('a 10° luminary conjunction orb covers 9° of separation', () => {
      const aspect = astrologer.aspect(
        planet('sun', 'luminary', 0),
        planet('moon', 'luminary', 9)
      )
      expect(aspect.name).toBe('conjunction')
      expect(aspect.direction).toBe('bidirectional')
    })

    it('the orb limit is inclusive', () => {
      const aspect = astrologer.aspect(
        planet('sun', 'luminary', 0),
        planet('moon', 'luminary', 10)
      )
      expect(aspect.name).toBe('conjunction')
    })

    it('no aspect just beyond the orb', () => {
      const aspect = astrologer.aspect(
        planet('sun', 'luminary', 0),
        planet('moon', 'luminary', 10.5)
      )
      expect(aspect).toBe(undefined)
    })
  })

  describe('aspect name when only one planet orb matches', () => {
    it('returns the name when only the second planet orb covers it', () => {
      // 7° apart: pluto (transpersonal, 5°) does not reach, sun (luminary, 10°) does
      const aspect = astrologer.aspect(
        planet('pluto', 'transpersonal', 30),
        planet('sun', 'luminary', 37)
      )
      expect(aspect.name).toBe('conjunction')
      expect(aspect.direction).toBe('unidirectional')
      expect(aspect.first.exist).toBe(false)
      expect(aspect.second.exist).toBe(true)
    })

    it('returns the name when only the first planet orb covers it', () => {
      const aspect = astrologer.aspect(
        planet('sun', 'luminary', 30),
        planet('pluto', 'transpersonal', 37)
      )
      expect(aspect.name).toBe('conjunction')
      expect(aspect.first.exist).toBe(true)
      expect(aspect.second.exist).toBe(false)
    })
  })

  describe('custom orbs', () => {
    it('picks the closest aspect when custom orbs overlap', () => {
      const orbs = { wide: { 0: 20, 30: 20 } }
      const aspect = astrologer.aspect(
        planet('a', 'wide', 0),
        planet('b', 'wide', 18),
        orbs
      )
      expect(aspect.name).toBe('semisextile')
      expect(aspect.direction).toBe('bidirectional')
    })

    it('ignores planet types without orbs instead of failing', () => {
      const aspect = astrologer.aspect(
        planet('a', 'unknown', 0),
        planet('b', 'unknown', 0),
        { luminary: { 0: 10 } }
      )
      expect(aspect).toBe(undefined)
    })
  })
})
