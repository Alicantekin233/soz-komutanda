// ham.txt satırlarını oyundaki aynı özetleyiciden geçirir: etiket<TAB>sözcükler
const fs=require('fs'),vm=require('vm'),D=__dirname+'/../../js/';vm.runInThisContext(['emir','beyin'].map(f=>fs.readFileSync(D+f+'.js','utf8')).join('\n')+';globalThis.B=Beyin');
const o=[];for(const l of fs.readFileSync(process.argv[2],'utf8').trim().split('\n')){const[e,s]=l.split('\t'),t=B.ozet(s);if(t.length)o.push(e+'\t'+t.join(' '))}fs.writeFileSync(process.argv[3],o.join('\n')+'\n');
