import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.argv[2]||'../..');
for(const f of ['public/app.js','src/worker.ts','supabase/schema.sql']){
 if(!fs.existsSync(path.join(root,f)))throw new Error('GymBr0 proje yolu bulunamadı. README.md dosyasına bakın.');
}
const files=['static','ux','scenarios','flows','api','persistence','db','drift','bench','leaderboard','history','sharing','programs'];
for (const file of files){
 const r=spawnSync(process.execPath,[file+'.mjs',root],{encoding:'utf8',timeout:120000});
 if(r.status!==0){console.error(r.stderr?.slice(-1500),r.error);throw new Error(file)}
 console.log(file+' tamamlandı.');
}
const read=f=>JSON.parse(fs.readFileSync(f+'.json','utf8'));
const [code,u,s,f,a,p,d,x,b,l,h,g,pr]=files.map(read);
const checks=[
 ['JS statik kontrolleri temiz',Object.entries(code).filter(([k])=>k.endsWith('.js')).every(([,v])=>!v.length)],
 ['Çeviri sözlüklerinde aynı anahtarlar var',!code.dict.diff.length],
 ['Normal mobil akışta istisna yok',!u.fail&&!u.errors?.length],
 ['Çevrimdışı yenilemede giriş korundu',u.offlineRecover?.join('/')==='false/42.5/8'],
 ['Yürüyüş düzenlenip silindi',u.walkEdited?.[0]?.distance_km===5.6&&u.walkDeleted?.length===0],
 ['Negatif tekrar ile kayıt engellendi',!u.negative],
 ['Geçerli yedek tekrarlanınca tek kayıt kaldı',s.backup.sessions===1&&s.backup.vol===250],
 ['Eksik yedekten sonra ana ekran çalışıyor',s.incompleteBackup.main>0],
 ['Kota hatasında taslak veya kayıt korundu',s.quota.after?.[0]>0||s.quota.after?.[1]],
 ['85×1 yanlış rekor olarak gösterilmedi',s.record.badge===false],
 ['Yeniden adlandırma geçmişi değiştirmedi',Array.isArray(s.editHistory)&&s.editHistory[0]===s.editHistory[1]],
 ['İki sekmede iki idman korundu',s.twoTabs.stored?.length===2],
 ['Son mesafe gönderildi ve kuyruk boşaldı',s.syncRace.sent?.at(-1)===5&&s.syncRace.pending?.length===0&&s.syncRace.state==='ok'],
 ['Grup mesajları aralıksız alındı',s.feedGap.missing===0],
 ['Tam eşitleme tüm geçmişi korudu',s.boundedSync.stored?.join('/')==='501/401'&&s.boundedSync.status==='ok'&&s.boundedSync.setRequests>11&&s.boundedSync.setCount===9018],
 ['Çıkışta gönderilmeyen kayıt korundu',s.logout.guestEmpty&&!s.logout.other&&s.logout.restored&&s.logout.stored.join()==='100'&&s.logout.queue.join()==='100'],
 ['Şablon isteği iptal edildiğinde kayıt yok',f.dismiss?.[0]===f.before?.[0]],
 ['Program oluşturulunca aktif taslak korundu',f.newProgram?.[1]===true],
 ['Geçersiz yürüyüş mesafesi kayıt oluşturmadı',f.negWalk?.length===0],
 ['Parçalı Türkçe yanıt doğru çözüldü',a.stream[1]==='Ölçüm denemesi'],
 ['Bozuk akışta boş başarı dönmedi',a.broken[0]!==200||!!a.broken[1]],
 ['İkinci model yanıt verdi',a.calls===2&&a.generation[0]===200],
 ['Tekrarlı kimlikler reddedildi veya ayrıştırıldı',!a.duplicates||new Set(a.duplicates.map(t=>t[0])).size===2&&a.duplicates.every(t=>new Set(t[1]).size===2)],
 ['Yarım kalan yazmada set sayısı tutarlı',p.interrupted.total===p.interrupted.rows],
 ['Aynı işlem yeniden denenince setler tekilleşti',p.retry.total===2&&p.retry.rows===2],
 ['Boş şema kuruldu ve ikinci kez çalıştı',d.install&&d.repeat],
 ['Beş örnekte yerel ve SQL puanı uyumlu',d.rank?.length===5&&d.rank.every(t=>t.equal)],
 ['Kurucu profili silinince devredilen grup korundu',d.remainingGroups?.[0].n===1],
 ['Canlı fonksiyon imzalarından geçiş başarılı',Object.values(x).every(t=>t==='OK')],
 ['Kopya program kimliği reddedildi',f.duplicates?.rejected],
 ['Paylaşım kendiliğinden seçilmedi',f.share?.[1]===false],
 ['Önceki günün geri bildirim girişi açık kaldı',f.sore?.join(',')==='001,001'],
 ['Geçersiz tarih reddedildi',p.invalidDate===null],
 ['Tek aktif program kuralı çift kaydı engelledi',d.uniqueError==='23505'],
 ['Yarım işlemden sonra ilk program aktif kaldı',p.interrupted.active==='a'&&p.retry.active==='b'&&p.programError],
 ['Mevcut tablolarda iki geçiş testi ve geri alma geçti',p.repeatedUpgrade&&p.interrupted.total===1&&p.sessionError&&p.retry.volume===425],
 ['Erişilebilirlik taramasında sekiz durumda uyarı yok',Object.values(u).filter(x=>x?.violations?.length===0).length===8],
 ['Filtre iki doğru kaydı gösterdi ve kaldırıldığında üçü de geri geldi',h.count===2&&h.cleared===3&&h.weights.length===2&&h.weights[0].endsWith('60 kg')&&h.weights[1].endsWith('65 kg')],
 ['Bitmiş antrenmanda geçersiz değer reddedildi ve düzeltme kalıcı',h.refused&&h.after.join()==='3,13,705,Updated,true'&&h.reloaded===705],
 ['Düzenlenen antrenman silinirken kuyruklar güncellendi',h.deleted&&!h.errors.length],
 ['İndirilen JSON yedeği düzenlenen kaydı içeriyor',h.downloaded],
 ['Filtre ve düzenleyicide erişilebilirlik uyarısı ve yatay taşma yok',[h.filters,h.editor].every(v=>!v.spills&&!v.errors.length)],
 ['Grup özeti ve not bağımsız seçime göre gönderildi',g.length===4&&g.every(r=>!r.errors.length&&r.local==='Example note'&&(r.mode==='none'?r.posts===0:r.posts===1&&r.group==='test')&&r.shared===(r.mode==='notes'?'Example note':null))],
 ['Yerel konum sorgusu ve yanlış tekrar sonrası kayıt doğru',p.position[0].my_rank_position_v2===1&&p.negative&&p.afterInvalid.volume===425],
 ['Kullanılmayan sözlük anahtarı veya eksik çeviri yok',!code.dict.unused.length&&!code.missing.length],
 ['Geçmiş ve sıralamada ilk 30 kayıt ve sonraki 30 kayıt açıldı',b.sizes?.length===4 && b.sizes.every(t=>t.displayed===Math.min(t.n,30)) && b.more===60 && l.after===60&&l.data?.length===4&&l.data.every(t=>t.rows===Math.min(t.n,30))],
 ['16 başlangıç programının tamamı geçerli ve güvenli',pr.catalogAudit?.templateCount===16 && pr.catalogAudit?.validateOk && pr.catalogAudit?.allValid && pr.catalogAudit?.defaultKey==='gymbr0_full_body'],
 ['Akıllı program önerisi 8 kullanıcı profilinde doğru eşleşti',pr.recommender?.length===8 && pr.recommender.every(r=>r.pass)],
 ['Program kataloğu, detay ve sihirbazda erişilebilirlik ve taşma yok',!pr.failure && !pr.errors?.length && pr.views?.length===6 && pr.views.every(v=>v.overflow<=0 && !v.violations?.length) && Object.values(pr.widths||{}).every(w=>w.onboarding<=0 && w.detail<=0)],
 ['Eski hareket kimlikleri, 2x hacim ve TR/EN geçişi çalışıyor',pr.legacy?.squatName==='Barbell Back Squat' && Number(pr.legacy?.benchBest?.w)===80 && Number(pr.legacy?.squatBest?.w)===100 && pr.e2e?.is2xAuto==='true' && pr.e2e?.volNow==='400' && pr.e2e?.histHasDouble && pr.e2e?.enTitle==='GymBr0 Full Body' && pr.e2e?.hasEditor===1]
].map(([test,result])=>({test,pass:!!result}));
const pass=checks.filter(x=>x.pass).length;
fs.writeFileSync('checks.json',JSON.stringify(checks,null,2));console.table(checks);console.log(pass+' / '+checks.length+' koşul sağlandı. Bu sayı ürün puanı değildir.');
if(pass!==checks.length)process.exitCode=1;
