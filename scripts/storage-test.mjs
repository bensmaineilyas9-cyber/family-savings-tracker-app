import '../lib/neon-dns-fallback.cjs'

const { Files } = await import('files-sdk')
const { neon } = await import('files-sdk/neon')

const bucket = process.env.RECEIPTS_BUCKET || 'my-bucket'
const key = process.env.STORAGE_TEST_KEY || 'uploads/test-file.txt'
const content = [
  'Hello from Neon Object Storage!',
  `This file was uploaded to "${bucket}" with the Neon Files SDK.`,
  'If you can read this, upload, list, and download all work.',
  '',
].join('\n')

const files = new Files({ adapter: neon({ bucket }) })

const uploaded = await files.upload(key, content, { contentType: 'text/plain' })
console.log(
  `Uploaded: ${uploaded.key} (${uploaded.size} bytes, ${uploaded.contentType})`,
)

const listed = await files.list({ prefix: 'uploads/' })
console.log(`Bucket listing (${bucket}, prefix "uploads/"):`)
for (const item of listed.items) {
  console.log(` - ${item.key} (${item.size} bytes, ${item.contentType})`)
}

const downloaded = await files.download(key)
const text = await downloaded.text()
console.log('Read back contents:')
console.log('---')
process.stdout.write(text.endsWith('\n') ? text : `${text}\n`)
console.log('---')

if (text !== content) {
  throw new Error('Downloaded contents do not match uploaded contents')
}
console.log('Round-trip verified.')
