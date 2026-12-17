/**
 * Reads a secret from the terminal without showing it, so the token is not on the screen and not in the
 * shell history (it is never a command argument). Piped input works too: `brevi login < token.txt`.
 */
export async function readSecret(question: string): Promise<string> {
  const input = process.stdin;
  if (!input.isTTY) {
    let text = '';
    for await (const chunk of input) text += String(chunk);
    return text.trim();
  }

  process.stderr.write(question);
  input.setRawMode(true);
  input.resume();
  input.setEncoding('utf8');
  return new Promise((resolve, reject) => {
    let value = '';
    const onData = (key: string) => {
      if (key === '\u0003') {
        finish();
        reject(new Error('Скасовано.'));
      } else if (key === '\r' || key === '\n') {
        finish();
        resolve(value.trim());
      } else if (key === '\u007f' || key === '\b') {
        value = value.slice(0, -1);
      } else {
        value += key;
      }
    };
    const finish = () => {
      input.off('data', onData);
      input.setRawMode(false);
      input.pause();
      process.stderr.write('\n');
    };
    input.on('data', onData);
  });
}
