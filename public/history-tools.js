'use strict';
window.HistoryTools = (() => {
  const strings = {
    tr: ['Filtre ve ilerleme','Başlangıç','Bitiş','Tüm hareketler','Uygula','Temizle','Bu aralıkta kayıt yok.','En yüksek ağırlık (kg)','Düzenle','Kaydet','Vazgeç','Tekrar','Not','Başlangıç tarihi bitişten sonra olamaz.','Hareket','Kayıt değişmiş. Tekrar açıp kontrol et.','Ağırlık girilmemiş.','Set'],
    en: ['Filter and progress','From','To','All exercises','Apply','Clear','No matching entries.','Heaviest set (kg)','Edit','Save','Cancel','Reps','Note','Start must be on or before end.','Exercise','Record changed. Reopen to review.','No weights logged.','Set']
  };
  const words = lang => strings[lang] || strings.tr;
  const keyOf = (row,id) => JSON.stringify([row.programId || '', id]);
  function filter(timeline, f = {}) {
    if (!f.start && !f.end && !f.move) return timeline;
    return timeline.filter(({date,session}) =>
      (!f.start || date >= f.start) && (!f.end || date <= f.end) &&
      (!f.move || (session && Object.keys(session.sets).some(id => keyOf(session,id) === f.move))));
  }
  function chart(timeline, key, t, esc) {
    if (!key) return '';
    const id = JSON.parse(key)[1];
    const points = [];
    for (const {date,session} of timeline) {
      let best = null;
      for (const set of session.sets[id] || []) {
        if (!window.DataLayer.validSet(set) || !String(set.w ?? '').trim()) continue;
        const kg = Number(String(set.w).replace(',','.'));
        if (best == null || kg > best) best = kg;
      }
      if (best != null) points.push({date,kg:best});
      if (points.length === 12) break;
    }
    if (!points.length) return `<p>${timeline.length ? t[16] : t[6]}</p>`;
    points.reverse();
    const max = Math.max(1,...points.map(p=>p.kg));
    const xy = points.map(({kg},i) => [points.length === 1 ? 150 : 10 + 280*i/(points.length-1),87-75*kg/max]);
    const labels = points.map(({date,kg})=>date+' · '+kg+' kg').join(', ');
    return `<div class="history-plot"><strong>${t[7]}</strong>
      <svg viewBox="0 0 300 98" role="img" aria-label="${esc(labels)}">
        <path d="M 10 87 H 290" stroke="var(--border-hi)"/>
        <polyline fill="none" stroke="var(--lime)" stroke-width="2" points="${xy.map(a=>a.join(',')).join(' ')}"/>
        ${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.5" fill="var(--lime)"><title>${esc(points[i].date)} · ${points[i].kg} kg</title></circle>`).join('')}
      </svg><div><span>${esc(points[0].date)} · ${points[0].kg} kg</span>
      <span>${esc(points.at(-1).date)} · ${points.at(-1).kg} kg</span></div></div>`;
  }
  function controls(list, timeline, f = {}, lang, esc, name) {
    const t=words(lang), choices=new Map();
    for (const session of list) {
      for (const id of Object.keys(session.sets || {})) {
        const key = keyOf(session,id);
        if (!choices.has(key)) choices.set(key,session.exerciseNames?.[id] || name(id));
      }
    }
    const options = [...choices].sort((a,b)=>a[1].localeCompare(b[1],lang))
      .map(([key,label])=>`<option value="${esc(key)}"${f.move===key?' selected':''}>${esc(label)}</option>`).join('');
    return `<details class="bcard history-tools" ${f.start||f.end||f.move?'open':''}>
      <summary>${t[0]}</summary>
      <form id="history-filter">
        <label>${t[1]}<input type="date" name="start" value="${esc(f.start)}"></label>
        <label>${t[2]}<input type="date" name="end" value="${esc(f.end)}"></label>
        <label class="full">${t[14]}<select name="move"><option value="">${t[3]}</option>${options}</select></label>
        <button class="btn" type="submit">${t[4]}</button>
        <button class="btn sec" type="button" id="history-clear">${t[5]}</button>
      </form>${chart(timeline,f.move,t,esc)}
      ${!timeline.length && !f.move ? `<p>${t[6]}</p>` : ''}</details>`;
  }
  function edit(row,lang,esc,name,invalid,onSave) {
    const t=words(lang);
    const dlg=document.createElement('dialog');
    dlg.className='history-edit';
    dlg.setAttribute('aria-labelledby','history-edit-title');
    const draft=structuredClone(row), values=[];
    const fields=Object.entries(draft.sets).map(([id,sets])=>`<fieldset>
      <legend>${esc(row.exerciseNames?.[id] || name(id))}</legend>
      ${sets.map((set,i)=>{
        const index=values.push(set)-1;
        return `<div><span>${t[17]} ${i+1}</span>
          <label>kg<input name="w${index}" inputmode="decimal" value="${esc(set.w)}"></label>
          <label>${t[11]}<input name="r${index}" required inputmode="numeric" value="${esc(set.r)}"></label></div>`;
      }).join('')}</fieldset>`).join('');
    dlg.innerHTML=`<form><h2 id="history-edit-title">${t[8]} · ${esc(row.date)}</h2>
      ${fields}<label>${t[12]}<textarea maxlength="2000" name="notes">${esc(row.notes)}</textarea></label>
      <div class="history-actions"><button class="btn sec" type="button">${t[10]}</button>
      <button class="btn" type="submit">${t[9]}</button></div></form>`;
    dlg.addEventListener('close',()=>dlg.remove(),{once:true});
    dlg.querySelector('button').onclick=()=>dlg.close();
    dlg.querySelector('form').onsubmit=async e=>{
      e.preventDefault();
      const form=new FormData(e.currentTarget);
      for (const [i,set] of values.entries()) {
        set.w=form.get('w'+i).trim().replace(',','.');
        set.r=form.get('r'+i).trim();
        if (!window.DataLayer.validSet(set)) return alert(invalid);
      }
      draft.notes=form.get('notes').trim();
      const submit=dlg.querySelector('[type=submit]');
      submit.disabled=true;
      try { await onSave(draft); dlg.close(); }
      catch (error) { alert(error.message); }
      finally { submit.disabled=false; }
    };
    document.body.appendChild(dlg);
    dlg.showModal();
  }
  return {controls,filter,edit,editLabel:lang=>words(lang)[8],dateError:lang=>words(lang)[13],conflict:lang=>words(lang)[15]};
})();
