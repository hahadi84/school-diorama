#!/usr/bin/env node
// Run only on a trusted local Yulgok project. This runs its Node code.
// Build in a fresh directory, then validate that exact output and compare or promote it.
import {existsSync, readFileSync, realpathSync, mkdirSync, mkdtempSync, rmSync,
        copyFileSync, symlinkSync, unlinkSync, lstatSync, readdirSync, renameSync} from 'node:fs'
import {join, dirname, resolve, basename} from 'node:path'
import {pathToFileURL} from 'node:url'
import {spawnSync} from 'node:child_process'
import {strict as assert} from 'node:assert'

const help='node check-yulgok.mjs [project-directory] [--write-dist | --compare offline.html]'
const json=path=>JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''))
const realFile=path=>{
 if(!existsSync(path)||!lstatSync(path).isFile())throw Error('일반 파일이 필요합니다 — '+path)
 return readFileSync(path)
}
function options(){
 let project,compare,write=false
 const args=process.argv.slice(2)
 while(args.length){
  const a=args.shift()
  if(a==='--write-dist'&&!write)write=true
  else if(a==='--compare'&&args.length&&!args[0].startsWith('--')&&!compare)compare=resolve(args.shift())
  else if(a.startsWith('-')||project)throw Error(help)
  else project=resolve(a)
 }
 if(write&&compare)throw Error(help)
 project ||= process.cwd()
 if(!existsSync(join(project,'package.json'))&&existsSync(join(project,'yulgok-seasons','package.json')))project=join(project,'yulgok-seasons')
 return {root:realpathSync(project),write,compare}
}
// Copy regular files only. Do not include credentials, previous output or local settings.
function snapshot(root){
 const files=new Map()
 function collect(p){
  const path=join(root,p),s=lstatSync(path)
  if(s.isDirectory())for(const f of readdirSync(path).sort())collect(join(p,f))
  else files.set(p,realFile(path))
 }
 for(const p of ['package.json','package-lock.json','build.mjs','verify.mjs','verify-commute.mjs','src'])collect(p)
 return files
}
function run(cwd,program){
 const result=spawnSync(process.execPath,[program],{cwd,stdio:'inherit',shell:false,timeout:240000})
 if(result.error)throw result.error
 if(result.status!==0)throw Error(program+' 검사 중단 — '+(result.signal||result.status))
}
async function anchors(tmp,html){
 const L=await import(pathToFileURL(join(tmp,'src','levels.js')).href)
 const near=(actual,expected,label)=>assert.ok(Math.abs(actual-expected)<1e-6,label+' — '+actual+' / '+expected)
 near(L.UPPER,4.17,'윗마당 기준')
 near(L.RED_TOP,19.97,'빨간 외벽 윗선')
 near(L.roadRise(0)+.13,L.GATE,'보도와 후문 접속')
 near(L.highCap-L.GATE,.16,'후문길 노란 턱')
 near(L.highCap-.055,2.505,'운동장 쪽 벽 높이')
 near(L.backWall.westTop-L.GATE,1.55,'화단 옹벽')
 near(L.boundary.bays,31,'원대로 철망 구간')
 near(L.backWall.bays,24,'후문길 철망 구간')
 near(L.wonRise(56)-L.wonRise(-93),5.55,'원대로 낙차')
 for(let x=-72;x<=51;x+=.5)near(L.roadRise(x),L.roadRise(0),'붉은 후문길 '+x)
 for(let z=52;z>-11;z-=.25)assert.ok(L.laneHeight(z)+1e-7>=L.laneHeight(z-.25),'후문 진입로 역경사 '+z)
 near(L.straight.z,L.crossing.z,'계단과 횡단보도 중심')
 near(L.wallEnd,L.podium.z+L.podium.length/2,'녹색 옹벽의 끝')
 const links=['#terrain','#fence','#verge','#back-wall','#field-side','#back-street','#houses']
 for(const link of links)assert.ok(html.includes(link),'실행본에서 직접 링크를 확인할 수 없습니다 — '+link)
 assert.ok(/three\.js authors/i.test(html)&&html.includes('Permission is hereby granted'),'Three.js 라이선스 누락')
 console.log('OK • 율곡초 기준 높이, 도로 종단, 직접 링크 7개 문자열, Three.js 라이선스')
}
async function main(){
 if(process.argv.includes('--help')){console.log(help);return}
 if(Number(process.versions.node.split('.')[0])<22)throw Error('Node.js 22 이상이 필요합니다.')
 const {root,write,compare}=options()
 const pkg=json(join(root,'package.json'))
 if(pkg.name!=='yulgok-seasons')throw Error('율곡초 전용 검사입니다. 대상 폴더를 확인하세요.')
 const deps=join(root,'node_modules')
 for(const name of ['three','esbuild']){
  const file=join(deps,name,'package.json')
  const v=json(join(root,'package-lock.json')).packages['node_modules/'+name].version
  if(!existsSync(file)||json(file).version!==v)throw Error(name+' '+v+'가 필요합니다. 새 작업 사본에서 npm ci를 실행하세요.')
 }
 const input=snapshot(root)
 const output=join(root,'dist','index.html')
 if(existsSync(dirname(output))&&!lstatSync(dirname(output)).isDirectory())throw Error('dist 경로를 확인하세요.')
 const tmp=realpathSync(mkdtempSync(join(root,'.diorama-check-')))
 if(dirname(tmp)!==root||!basename(tmp).startsWith('.diorama-check-'))throw Error('임시 경로 확인 실패')
 const link=join(tmp,'node_modules')
 try{
  for(const [p] of input){
   mkdirSync(dirname(join(tmp,p)),{recursive:true})
   copyFileSync(join(root,p),join(tmp,p))
  }
  symlinkSync(realpathSync(deps),link,process.platform==='win32'?'junction':'dir')
  run(tmp,'build.mjs')
  const built=join(tmp,'dist','index.html'),data=realFile(built)
  run(tmp,'verify.mjs')
  await anchors(tmp,data.toString('utf8'))
  assert.ok(data.equals(realFile(built)),'검사 도중 결과가 변경됐습니다.')
  const now=snapshot(root)
  if(input.size!==now.size||[...input].some(([p,d])=>!now.has(p)||!d.equals(now.get(p))))throw Error('검사 도중 소스가 변경됐습니다. 다시 실행하세요.')
  const same=existsSync(output)&&data.equals(realFile(output))
  if(!same&&!write)throw Error('dist/index.html이 없거나 새 빌드와 다릅니다. 의도한 변경이면 --write-dist로 재검사하세요.')
  if(!same){
   mkdirSync(dirname(output),{recursive:true})
   renameSync(built,output)
  }
  assert.ok(data.equals(realFile(output)),'실행본 기록 확인 실패')
  if(compare&&!realFile(compare).equals(data))throw Error('별도 오프라인 파일이 빌드 결과와 다릅니다.')
  console.log('PASS • '+(same?'기존 실행본과 일치':'검사 통과 후 dist/index.html 갱신')+(compare?' · 오프라인 사본 일치':'')+' · 화면 검토는 별도')
 }finally{
  // Disconnect the dependency junction before removing only this run's scratch directory.
  if(existsSync(link)&&lstatSync(link).isSymbolicLink())unlinkSync(link)
  if(!lstatSync(tmp).isSymbolicLink()&&realpathSync(tmp)===tmp&&dirname(tmp)===root)rmSync(tmp,{recursive:true,force:true})
 }
}
main().catch(e=>{console.error('FAIL • '+e.message);process.exitCode=1})
