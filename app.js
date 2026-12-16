const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const morgan = require('morgan')

const app = express()

app.set('trust proxy', 'loopback')

// cors
app.use(cors())

if (process.env.ENVIRONMENT !== 'test') {
  // logger
  app.use(
    morgan(
      '[:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length]'
    )
  )
}

// helmet configurations
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"]
      }
    },
    referrerPolicy: { policy: 'no-referrer' }
  })
)

// Permissions-Policy (replaces the deprecated Feature-Policy header)
app.use((req, res, next) => {
  res.setHeader('Permissions-Policy', 'fullscreen=(self), sync-xhr=()')
  next()
})

app.use(express.json())

const api = require('./src/api')

app.use(api)

module.exports = app
