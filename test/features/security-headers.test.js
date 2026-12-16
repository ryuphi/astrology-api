const request = require('supertest')
const app = require('./../../app')

describe('Security headers', () => {
  it('sets helmet and permissions policy headers', async () => {
    const response = await request(app).get('/')

    expect(response.headers['content-security-policy']).toBe("default-src 'self'")
    expect(response.headers['referrer-policy']).toBe('no-referrer')
    expect(response.headers['x-content-type-options']).toBe('nosniff')
    expect(response.headers['permissions-policy']).toBe('fullscreen=(self), sync-xhr=()')
    expect(response.headers['x-powered-by']).toBeUndefined()
  })
})
