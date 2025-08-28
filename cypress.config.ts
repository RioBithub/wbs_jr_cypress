import { defineConfig } from 'cypress'
import fs from 'fs'
import path from 'path'

export default defineConfig({
  e2e: {
    baseUrl: 'https://wbs.jasaraharja.co.id',
    video: false,
    setupNodeEvents(on, config) {
      const reportDir = path.join(config.projectRoot, 'jr-report')
      const jsonPath  = path.join(reportDir, 'results.json')

      const readJsonArray = (): any[] => {
        try {
          if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true })
          if (!fs.existsSync(jsonPath)) return []
          const raw = fs.readFileSync(jsonPath, 'utf8')
          return raw?.trim() ? JSON.parse(raw) : []
        } catch (_e) { return [] }
      }

      const writeJsonArray = (arr: any[]) => {
        if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true })
        fs.writeFileSync(jsonPath, JSON.stringify(arr, null, 2), 'utf8')
      }

      on('task', {
        'jr:append'(data: any) {
          const arr = readJsonArray()
          arr.push(data)
          writeJsonArray(arr)
          return true // harus return sesuatu yang serializable
        },
        'jr:reset'() {
          if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true })
          writeJsonArray([])
          return true
        },
      })

      return config
    },
  },
})
