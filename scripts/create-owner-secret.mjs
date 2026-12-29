// Supply a strong password on stdin; output is the secret JSON, not the password.
// Store the output directly in AWS Secrets Manager, never in the repository.
import { randomBytes, scryptSync } from 'node:crypto';
const chunks=[];
for await(const chunk of process.stdin) chunks.push(chunk);
const password=Buffer.concat(chunks).toString('utf8').replace(/\r?\n$/,'');
if(password.length<16 || password.length>256) { console.error('Choose a unique password of at least 16 characters (maximum 256).'); process.exit(1); }
const salt=randomBytes(16);
const passwordHash=salt.toString('hex')+':'+scryptSync(password,salt,64).toString('hex');
process.stdout.write(JSON.stringify({passwordHash,sessionSecret:randomBytes(32).toString('hex')}));
