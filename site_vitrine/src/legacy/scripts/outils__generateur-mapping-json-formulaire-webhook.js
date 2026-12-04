const g=[{label:"Nom",name:"name",jsonKey:"name",type:"text",required:!0,placeholder:"Jean Dupont"},{label:"E-mail",name:"email",jsonKey:"email",type:"email",required:!0,placeholder:"vous@exemple.fr"},{label:"Message",name:"message",jsonKey:"message",type:"textarea",required:!0,placeholder:"Votre message…"}];let a=g.map((e,t)=>({...e,id:`f-${t}`}));const h=document.getElementById("wh-fields"),b=document.getElementById("wh-webhook-url"),w=document.getElementById("wh-redirect"),f=document.getElementById("wh-honeypot"),v=document.getElementById("wh-form-id"),E=document.getElementById("wh-json-preview"),$=document.getElementById("wh-code");function x(e){return e.type==="number"?42:e.type==="email"?"client@exemple.fr":e.type==="tel"?"+33612345678":e.type==="url"?"https://exemple.fr":e.name==="name"||e.jsonKey==="name"?"Alice Martin":e.placeholder||e.label}function _(){const e={};for(const t of a)e[t.jsonKey||t.name]=x(t);return e}function l(e){return e.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}function j(e){const t=e.required?" required":"",n=e.placeholder?` placeholder="${l(e.placeholder)}"`:"",r=e.type==="email"?' autocomplete="email"':e.name==="name"?' autocomplete="name"':"";if(e.type==="textarea")return`  <label>${l(e.label)}
    <textarea name="${l(e.name)}"${t}${n}></textarea>
  </label>`;const s=e.type==="text"?"text":e.type;return`  <label>${l(e.label)}
    <input type="${s}" name="${l(e.name)}"${t}${n}${r}>
  </label>`}function k(){const e=(v.value.trim()||"contact").replace(/[^a-zA-Z0-9_-]/g,"")||"contact",t=f.value.trim()||"website",n=b.value.trim()||"https://webhooky.builders/webhook/form/VOTRE_JETON",r=w.value.trim(),s=a.map(j).join(`
`),i=r?`      window.location.href = '${r.replace(/'/g,"\\'")}';
      return;`:`      form.reset();
      if (status) status.textContent = 'Merci, votre message a bien été envoyé.';`,c=a.map(o=>`    ${JSON.stringify(o.name)}: ${JSON.stringify(o.jsonKey||o.name)}`).join(`,
`),d=a.some(o=>o.jsonKey&&o.jsonKey!==o.name)?`    const raw = Object.fromEntries(new FormData(form));
    if (raw[HONEYPOT]) return;
    const FIELD_MAP = {
${c}
    };
    const data = {};
    for (const [htmlName, jsonKey] of Object.entries(FIELD_MAP)) {
      if (raw[htmlName] !== undefined && raw[htmlName] !== '') data[jsonKey] = raw[htmlName];
    }`:`    const data = Object.fromEntries(new FormData(form));
    if (data[HONEYPOT]) return;
    delete data[HONEYPOT];`;return`<form id="${e}">
${s}
  <input type="text" name="${l(t)}" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">
  <button type="submit">Envoyer</button>
  <p id="${e}-status" role="status"></p>
</form>

<style>.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}</style>

<script>
  const form = document.getElementById('${e}');
  const status = document.getElementById('${e}-status');
  const WEBHOOK = '${n.replace(/'/g,"\\'")}';
  const HONEYPOT = '${t.replace(/'/g,"\\'")}';
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
${d}
    if (status) status.textContent = 'Envoi…';
    try {
      const res = await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
${i}
    } catch {
      if (status) status.textContent = 'Envoi impossible pour le moment. Réessayez plus tard.';
    }
  });
<\/script>`}function O(e){const t=document.createElement("div");return t.className="wh-field-row",t.dataset.id=e.id,t.innerHTML=`
      <label class="wh-field-row__cell">
        <span class="wh-field-row__label">Libellé</span>
        <input type="text" data-k="label" value="${l(e.label)}">
      </label>
      <label class="wh-field-row__cell">
        <span class="wh-field-row__label">name HTML</span>
        <input type="text" data-k="name" value="${l(e.name)}">
      </label>
      <label class="wh-field-row__cell">
        <span class="wh-field-row__label">Clé JSON</span>
        <input type="text" data-k="jsonKey" value="${l(e.jsonKey)}">
      </label>
      <label class="wh-field-row__cell">
        <span class="wh-field-row__label">Type</span>
        <select data-k="type">
          <option value="text"${e.type==="text"?" selected":""}>text</option>
          <option value="email"${e.type==="email"?" selected":""}>email</option>
          <option value="tel"${e.type==="tel"?" selected":""}>tel</option>
          <option value="url"${e.type==="url"?" selected":""}>url</option>
          <option value="number"${e.type==="number"?" selected":""}>number</option>
          <option value="textarea"${e.type==="textarea"?" selected":""}>textarea</option>
        </select>
      </label>
      <label class="wh-field-row__cell wh-field-row__check">
        <input type="checkbox" data-k="required"${e.required?" checked":""}>
        <span>Obligatoire</span>
      </label>
      <button type="button" class="btn btn--secondary wh-field-row__remove" title="Supprimer ce champ">×</button>
    `,t.querySelectorAll("input, select").forEach(n=>{n.addEventListener("input",()=>y()),n.addEventListener("change",()=>y())}),t.querySelector(".wh-field-row__remove")?.addEventListener("click",()=>{a=a.filter(n=>n.id!==e.id),u()}),t}function y(){h.querySelectorAll(".wh-field-row").forEach(e=>{const t=e.dataset.id,n=a.find(d=>d.id===t);if(!n)return;const r=e.querySelector('[data-k="label"]'),s=e.querySelector('[data-k="name"]'),i=e.querySelector('[data-k="jsonKey"]'),c=e.querySelector('[data-k="type"]'),m=e.querySelector('[data-k="required"]');n.label=r.value,n.name=s.value,n.jsonKey=i.value,n.type=c.value,n.required=m.checked}),p()}function u(){h.replaceChildren(...a.map(O)),p()}function p(){E.value=JSON.stringify(_(),null,2),$.value=k()}document.getElementById("wh-add-field")?.addEventListener("click",()=>{const e=a.length+1;a.push({id:`f-${Date.now()}`,label:`Champ ${e}`,name:`field_${e}`,jsonKey:`field_${e}`,type:"text",required:!1,placeholder:""}),u()});[b,w,f,v].forEach(e=>e.addEventListener("input",()=>p()));document.getElementById("wh-copy-json")?.addEventListener("click",async()=>{await navigator.clipboard.writeText(E.value)});document.getElementById("wh-copy-code")?.addEventListener("click",async()=>{await navigator.clipboard.writeText($.value)});u();
