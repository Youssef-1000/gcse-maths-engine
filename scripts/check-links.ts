import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { registry } from '../src/resources.ts'

const curl = promisify(execFile)
for (const resource of registry) {
  try {
    const { stdout } = await curl('curl', [
      '--silent', '--show-error', '--location', '--max-redirs', '3',
      '--proto', '=https', '--max-time', '25', '--compressed',
      '--write-out', '\\n%{response_code} %{url_effective} %{content_type}', resource.url,
    ], { maxBuffer: 5_000_000 })
    const [status, url, type] = stdout.slice(stdout.lastIndexOf('\n') + 1).split(' ')
    const title = stdout.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1].trim() ?? ''
    if (status !== '200' || new URL(url).hostname !== new URL(resource.url).hostname
      || !type.startsWith('text/html') || !resource.expectedTitle.test(title)) {
      throw Error(`Unexpected response ${status} – ${title.slice(0, 100)}`)
    }
    console.log(`PASS ${resource.provider} / ${resource.title} – ${title.slice(0, 100)}`)
  } catch (error) {
    console.error(`FAIL ${resource.provider} / ${resource.title}`, (error as Error).message)
    process.exitCode = 1
  }
}
