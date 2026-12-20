import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
const bundle=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',target:'es2021',write:false,charset:'utf8',legalComments:'none'})
const html=read('src/index.html','utf8').replace('/* STYLE */',()=>read('src/style.css','utf8'))
 .replace('/* JS */',()=> '/*! '+read('node_modules/three/LICENSE','utf8')+' */\n'+bundle.outputFiles[0].text.replaceAll(/<\/script/ig,'<\\/script'))
write('dist/index.html',html)
console.log('Standalone site built',Buffer.byteLength(html),'bytes')

