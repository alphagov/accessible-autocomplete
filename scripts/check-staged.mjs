import { exec } from 'node:child_process'
import { styleText } from 'node:util'

exec('git diff --name-only dist/', (err, stdout) => {
  if (err) {
    console.log(styleText('red', 'ERROR:'), err)
    return process.exit(1)
  }

  if (stdout.toString().length) {
    console.log(styleText('red', 'ERROR:'), 'There are unstaged changes in `dist/` after running `npm run build`. Please commit them.')
    return process.exit(1)
  }

  process.exit()
})
