import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { allEntries } from '../src/curriculum.js'

const output = fileURLToPath(new URL('../public/audio/', import.meta.url))
const temporary = mkdtempSync(join(tmpdir(), 'shiju-audio-'))
const source = join(temporary, 'sentence.txt')
mkdirSync(output, { recursive: true })

try {
  for (const { id, sentence } of allEntries.values()) {
    if (id.startsWith("week-")) continue
    writeFileSync(source, sentence)
    const clip = join(temporary, 'sentence.mp3')
    const result = spawnSync('ffmpeg', [
      '-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi',
      '-i', `flite=textfile=${source}:voice=slt`,
      '-af', 'atempo=0.94,apad=pad_dur=0.1', '-codec:a', 'libmp3lame',
      '-b:a', '40k', clip,
    ], { stdio: 'inherit' })
    if (result.error) throw result.error
    if (result.status !== 0) throw new Error(`音频生成失败：${id}`)
    copyFileSync(clip, join(output, `${id}.mp3`))
  }
  console.log(`基础练习音频已生成。`)
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
