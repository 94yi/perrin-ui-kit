import {spawnSync} from 'node:child_process';
import {rmSync,readdirSync} from 'node:fs';
const update=process.argv.includes('--update');
function run(args){
  const result=spawnSync(process.execPath,args,{stdio:'inherit',timeout:300000});
  if(result.error||result.status!==0)throw result.error||Error('Failed: '+args.join(' '));
}
try{
  rmSync('artifacts/ui',{recursive:true,force:true});
  if(update && process.env.CI)throw Error('Cannot rewrite baselines in CI');
  // build.test.mjs exercises the same packager and checks every local reference.
  run(['--test',...readdirSync('tests').filter(f=>f.endsWith('.test.mjs')).map(f=>'tests/'+f)]);
  run(['scripts/build.mjs']);
  run(['scripts/accept.mjs',...(update?['--update']:[])]);
  console.log(update?'Baseline written. Run npm run build to verify.':'UI acceptance passed.');
} catch(e){
  rmSync('dist',{recursive:true,force:true});
  throw e;
}
