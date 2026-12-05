import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import bcrypt from "bcryptjs";

const terminal = readline.createInterface({ input: stdin, output: stdout });
try {
  const password = await terminal.question("Administrator password: ");
  if (password.length < 12) throw new Error("Use a password of at least 12 characters.");
  console.log(await bcrypt.hash(password, 12));
} finally {
  terminal.close();
}
