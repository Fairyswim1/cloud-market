import {mkdir,copyFile,cp,writeFile} from 'node:fs/promises';import {execFileSync} from 'node:child_process';
await mkdir('dist',{recursive:true});
for(const f of ['tutorial-state.mjs','tutorial.mjs','tutorial.css','painted-controls.css','sound.mjs','sound.css','index.html','style.css','app.mjs','first-orders.mjs','engine.mjs','levels.mjs'])await copyFile(f,'dist/'+f);
for(const d of ['assets','theme','assessment'])await cp(d,'dist/'+d,{recursive:true});
let commit=process.env.VERCEL_GIT_COMMIT_SHA||null;if(!commit)try{commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch{}
await writeFile('dist/build-info.json',JSON.stringify({id:'cloud-market',commit}));
console.log('Built standalone Vercel files');

for(const f of ['math-display.mjs','math-display.css','math-setup.mjs'])await copyFile(f,'dist/'+f);
await cp('vendor','dist/vendor',{recursive:true});

for(const f of ['music.mjs','music.css'])await copyFile(f,'dist/'+f);
