// Node.js 18+. No network, dependencies or project-specific paths.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {resolve, dirname, join} from 'node:path'
const [name,output,version='待定',...rest]=process.argv.slice(2)
if(!name?.trim()||!output?.trim()||!version.trim()||rest.length||/[\r\n]/.test(name+version)){
 console.error('用法：node init-launch.mjs "项目名" "新目录" [版本]')
 process.exit(2)
}
const source=file=>readFileSync(new URL('../assets/'+file,import.meta.url),'utf8')
const release=source('release-template.md').replace('[项目名] · [版本]',()=>name.trim()+' · '+version.trim())
const header=file=>source(file).split(/\r?\n/,1)[0]+'\n'
const files={'release.md':release,'pages.csv':header('pages-template.csv'),'data.csv':header('data-template.csv')}
const dir=resolve(output)
mkdirSync(dirname(dir),{recursive:true})
try { mkdirSync(dir) }
catch(e){
 if(e.code!=='EEXIST')throw e
 console.error('目录已存在，未覆盖任何记录。请复用现有记录或指定新目录。')
 process.exit(1)
}
for(const [file,content] of Object.entries(files)){
 const dest=join(dir,file)
 writeFileSync(dest,content,{flag:'wx'})
 console.log(dest)
}
