// Run from any directory. The verified standalone build is the only deployable file.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, renameSync, writeFileSync, unlinkSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const args = process.argv.slice(2)
if (args.length > 1 || (args.length && args[0] !== '--update')) {
  throw new Error('node tools/yulgok.mjs [--update]')
}
const here = fileURLToPath(new URL('../', import.meta.url))
const check = spawnSync(process.execPath, [
  'skills/school-diorama/scripts/check-yulgok.mjs', 'schools/yulgok', '--write-dist'
], {cwd: here, stdio: 'inherit'})
if (check.error) throw check.error
if (check.status !== 0) process.exit(check.status || 1)

const data = readFileSync(join(here, 'schools/yulgok/dist/index.html'))
const target = join(here, 'docs/yulgok/index.html')
if (!existsSync(target) || !data.equals(readFileSync(target))) {
  if (!args.includes('--update')) {
    throw new Error('공개본과 다릅니다. 변경 내용을 확인하고 --update로 갱신하세요.')
  }
  const temp = target + '.' + process.pid + '.tmp'
  writeFileSync(temp, data, { flag: 'wx' })
  try {
    renameSync(temp, target)
  } finally {
    if (existsSync(temp)) unlinkSync(temp)
  }
}
if (!data.equals(readFileSync(target))) throw new Error('HTML 기록 오류')
console.log('공개할 docs/yulgok/index.html과 검증된 빌드가 일치합니다.')
