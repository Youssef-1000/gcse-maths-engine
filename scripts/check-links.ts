import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { registry } from '../src/resources.ts'

const curl = promisify(execFile)
// Keep each result visible in the pull request checks, even without access to log archives.
function report(success: boolean, message: string) {
  const line = message.replaceAll('%', '%25').replace(/[\r\n]/g, ' ')
  if (process.env.GITHUB_ACTIONS) console.log(`::${success ? 'notice' : 'error'}::${line}`)
  else console.log(message)
}
for (const resource of registry) {
  try {
    const { stdout } = await curl(
      'curl',
      [
        '--silent',
        '--show-error',
        '--location',
        '--max-redirs',
        '3',
        '--proto',
        '=https',
        '--max-time',
        '25',
        '--compressed',
        '--write-out',
        '\\n%{response_code} %{url_effective} %{content_type}',
        resource.url,
      ],
      { maxBuffer: 5_000_000 },
    )
    const [status, url, type] = stdout.slice(stdout.lastIndexOf('\n') + 1).split(' ')
    const title = stdout.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1].trim() ?? ''
    if (
      status !== '200' ||
      url !== resource.url ||
      !type.startsWith('text/html') ||
      !resource.expectedTitle.test(title)
    ) {
      throw Error(`Unexpected response ${status} at ${url.split('?')[0]} – ${title.slice(0, 100)}`)
    }
    report(true, `PASS ${resource.provider} / ${resource.title} – ${title.slice(0, 100)}`)
  } catch (error) {
    report(false, `FAIL ${resource.provider} / ${resource.title} – ${(error as Error).message}`)
    process.exitCode = 1
  }
}
