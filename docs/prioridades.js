// Columns are additive. Never average the rates of two groups.
function prioridadesPainel(root, state, en, esc) {
  const tr = (pt, english) => en ? english : pt;
  const fmt = (n, k=0) => n.toLocaleString(en?'en-US':'pt-BR',{minimumFractionDigits:k,maximumFractionDigits:k});
  const rows = window.prioridades.filter(([year,region]) =>
    (state.ano==='all'||year===state.ano) && (!state.regiao||region===state.regiao));
  const sum = i => rows.reduce((n,r)=>n+r[i],0);
  const missing=sum(11);
  const byCat=state.groupByCategory||false;
  const rate=state.rankByRate||false;
  const groups=new Map();
  for (const r of rows) {
    const key=r[byCat?(en?4:3):2];
    const acc=groups.get(key)||[0,0,0,0,0,0,0];
    acc.forEach((v,i)=>acc[i]=v+r[i+5]);
    groups.set(key,acc);
  }
  const data=Array.from(groups, ([name,[n,late,a,sa,b,sb,unknown]])=>({
    name,n,late,valid:n-unknown,rate:n>unknown?100*late/(n-unknown):0,
    coverage:n>unknown?100*(a+b)/(n-unknown):0,gap:a&&b?sa/a-sb/b:null
  })).filter(d=>!rate||d.valid>=100).sort((a,b)=>
    (rate?b.rate-a.rate:b.late-a.late)||b.valid-a.valid||a.name.localeCompare(b.name));
  const title=data.slice(0,3).map(d=>esc(d.name)).join(' · ');
  const metric=d=>rate?d.rate:d.late;
  const pct=v=>fmt(v,1)+'%';
  const valid=sum(5)-missing;
  root.innerHTML=`<div class="prior">
    <div class="decisions">
      <div><span>${tr('Entregues','Delivered')}</span><strong>${fmt(sum(5))}</strong></div>
      <div><span>${tr('Com atraso','Late')}</span><strong>${fmt(sum(6))}</strong></div>
      <div><span>${tr('Taxa de atraso','Late share')}</span><strong>${valid?pct(100*sum(6)/valid):'—'}</strong></div>
      <div><span>${tr('Sem prazo aferível','Unknown timing')}</span><strong>${fmt(missing)}</strong></div>
    </div>
    <div class="choice">
      <div class="seg"><button aria-pressed="${!byCat}" id="uf">${tr('Estado','State')}</button><button aria-pressed="${byCat}" id="cat">${tr('Categoria principal','Primary category')}</button></div>
      <div class="seg"><button aria-pressed="${!rate}" id="vol">${tr('Volume','Volume')}</button><button aria-pressed="${rate}" id="rate">${tr('Taxa · mín. 100','Rate · min. 100')}</button></div>
    </div>
    <h2>${title? (rate?tr('Maiores taxas','Highest rates'):tr('Mais atrasos','Most delays'))+' · '+title:tr('Amostra insuficiente. Amplie os filtros.','Too few orders. Broaden the filters.')}</h2>
    <p>${rate?tr('Investigue a recorrência nesses grupos. A taxa considera apenas entregas com prazo aferível.','Check for recurring delays in these groups. Rates use known delivery timing only.'):tr('Comece por estas rotas ou categorias para alcançar mais pedidos. Compare a taxa antes de intervir.','Start here to reach more orders. Compare rates before acting.')}</p>
    <div class="rank" tabindex="0"><table><thead><tr>${[byCat?tr('Categoria','Category'):tr('Estado','State'),tr('Entregues','Delivered'),tr('Prazos válidos','Known timing'),tr('Atrasos','Late'),tr('Taxa','Rate'),tr('Com nota','Rated'),tr('Dif. de nota','Rating gap')].map(l=>'<th>'+l+'</th>').join('')}</tr></thead>
    <tbody>${data.map(d=>`<tr><th scope="row">${esc(d.name)}<meter aria-label="${rate?tr('Taxa','Rate'):tr('Atrasos','Delays')}" min="0" max="${metric(data[0])||1}" value="${metric(d)}" title="${rate?pct(d.rate):fmt(d.late)}"></meter></th><td>${fmt(d.n)}</td><td>${fmt(d.valid)}</td><td>${fmt(d.late)}</td><td>${d.valid?pct(d.rate):'—'}</td><td>${d.valid?pct(d.coverage):'—'}</td><td>${d.gap===null?'—':fmt(d.gap,2)}</td></tr>`).join('')}</tbody></table></div>
    <p>${tr('Deslize a tabela. Cobertura entre prazos válidos. Diferença = média com atraso menos média no prazo, em pontos de 1 a 5. Sem uma das notas, o valor fica em branco. Fonte: Olist, 2016–2018.','Scroll the table. Coverage uses known timing. Gap = late minus on-time mean rating on a 1–5 scale. Missing groups have no estimate. Source: Olist, 2016–2018.')}</p>
  </div>`;
  for(const [id,field,v] of [['uf','groupByCategory',false],['cat','groupByCategory',true],['vol','rankByRate',false],['rate','rankByRate',true]]){
    root.querySelector('#'+id).onclick=()=>{
      state[field]=v;
      prioridadesPainel(root,state,en,esc);
      root.querySelector('#'+id).focus({preventScroll:true});
    };
  }
}
