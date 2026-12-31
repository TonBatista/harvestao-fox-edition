const icon=id=>'<svg viewBox="0 0 48 48" aria-hidden="true"><use href="personagens-icons.svg#'+id+'"/></svg>';
const svg=(body)=>'<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="42" rx="15" ry="3" fill="#695136" opacity=".23"/>'+body+'</svg>';
const outfits={
 overalls:['M16 8 8 12 3 22l8 4 4-5-2 18q11 4 22 0l-2-18 4 5 8-4-5-10-8-4-8 5Z','#777181','#f4dfb7','M16 9v13h16V9M19 25h10v6l-5 2-5-2Zm-3-7v2m16-2v2'],
 field:['M17 8l-7 4-7 22 7 3 6-13-2 15q10 4 20 0l-2-15 6 13 7-3-7-22-7-4-7 6Z','#819664','#b3c792','M24 14v25m-9-20 8 3 9-3m-16 9h5v5h-5m12-5h5v5h-5'],
 safari:['M17 8 9 12l-6 10 9 5 4-5-2 17q10 4 20 0l-2-17 4 5 9-5-6-10-8-4-7 6Z','#b89462','#e8cb98','m18 10 6 6 7-6m-7 6v22m-9-15h6v5h-6m12-5h6v5h-6'],
 explorer:['M16 8 9 12l-5 10 8 5 4-7-2 18q10 5 20 0l-2-18 4 7 8-5-5-10-7-4-8 7Z','#9e7852','#e2b982','m14 10 5 22-1 7m16-29-5 22 1 7m-6-26v25m-10-11h7v6h-7m13-6h7v6h-7'],
 rain:['M15 13c0-8 4-11 9-11s9 3 9 11l6 4 6 18-7 3-3-8 1 10q-12 3-24 0l1-10-3 8-7-3 6-18Z','#bc913d','#efd07b','M17 13q7-9 14 0m-7 3v25m-10-12 7-3m13 3-7-3'],
};
const hats={
 Bone:['M10 28q0-14 12-16 12-2 15 11l-2 9Z','M8 30q15 7 32-2l4 5Q25 44 7 35Z','#77925f'],
 Invertido:['M11 29q0-16 13-17 12 0 15 14l-4 7Z','M3 33l13-6 18 7q-11 8-30 3Z','#a27751'],
 Safari:['M15 28l2-13h13l4 13Z','M6 29q18-7 36 0 4 6-7 8-16 2-30-2-3-2 1-6Z','#bd9c63'],
 Bucket:['M14 29l3-15h14l4 15Z','M14 26h21l7 10q-18 9-36 0Z','#7e9a81'],
 Gorro:['M12 33V24q0-15 12-15t12 15v9Z','M11 29h26v8H11Z','#a76852'],
 Ushanka:['M11 22q0-11 13-12 13 2 13 13v9H11Z','M8 26q16-5 32 0l-3 13h-8v-9H19v9h-8Z','#947e6b'],
 Newsboy:['M9 29q-1-13 16-17 9 0 15 12l-5 9Z','M14 31q15 0 29-5l1 4q-17 9-30 6Z','#8f8056'],
 Turban:['M10 31Q9 9 25 11q16 1 13 21-13 8-28-1Z','M10 29q16-6 22-16l5 7Q24 36 12 35Z','#b77a4e'],
 Bandana:['M10 31q0-17 14-17t14 17Z','M10 25h28l7 14-9-3-5-6H10Z','#9c6b67'],
 Mineiro:['M10 29q0-14 13-16 12 0 14 12l-3 7Z','M9 30q17 5 32-3l4 5q-17 9-35 5Z','#ad8d57']
};
const hair={
 short:'M10 19q3-11 15-11 12 1 13 11l-5 6-6-5-5 5-4-3-7 4Z',braids:'M10 21q0-13 14-13t14 13l-5 4 3 8 1 7-5 1-5-15-8 1-4 14-5-1 2-12Z',
 crop:'M11 19q0-11 13-11 13 0 13 11l-5-2-14 3Z',swept:'M11 22q0-17 22-13l7-4-3 11-6 3-12 4-5 6Z',
 curls:'M10 25q-4-1-4-6t5-6q-1-6 5-6 2-5 8-3 6-2 9 3 6 1 6 6 6 3 3 8l-8 4-5-6-4 4-7-4-5 7Z',
 waves:'M10 17q3-10 14-10t14 10q-1 9 3 17l2 7-11-1-4-16-10 1-3 15-10 1q5-11 5-24Z',
 bob:'M9 30V19q0-12 15-12t15 12v12l-7 6-3-15-9 1-3 14Z',
 bun:'M12 23q0-11 9-14-1-7 6-7 7 0 7 7l-4 3q8 2 8 13l-5 1-5-6-12 5Z',
 spiky:'M9 22l3-12 5 3 6-10 5 8 10-5-2 10 4 6-7 5-4-7-10 5-4-1Z',
 sidebraid:'M9 21q0-13 15-13 15 0 15 15l-4 11 1 7-6 1-5-17-8-3-3 7Z'
};
const cloth={plain:'#a27c5a',plaid:'repeating-linear-gradient(90deg,#802e36aa 0 4px,#dcb08475 4px 8px),repeating-linear-gradient(#bd7259 0 4px,#e6c292 4px 8px)',wool:'repeating-linear-gradient(67deg,#8e765d 0 1px,#dbc3a0 1px 4px)',holiday:'repeating-linear-gradient(#24694a 0 4px,#f7d8a1 4px 6px,#973d35 6px 12px)'};
export function optionArt(key,id){
 if(key==='outfit'){const [d,c,hi,detail]=outfits[id==='original'?'overalls':id];return svg('<path d="'+d+'" fill="'+c+'" stroke="#73583c" stroke-width="1.6" stroke-linejoin="round"/><path d="'+detail+'" fill="none" stroke="'+hi+'" stroke-width="1.7" stroke-linejoin="round"/>');}
 if(key==='hat'&&hats[id]){const [crown,brim,c]=hats[id];return svg('<path d="'+brim+'" fill="'+c+'" stroke="#68513d" stroke-width="1.5"/><path d="'+crown+'" fill="'+c+'" stroke="#68513d" stroke-width="1.5"/><path d="M14 27q11 4 20-1" fill="none" stroke="#ede0b2" stroke-opacity=".68" stroke-width="1.6"/>'+(id==='Mineiro'?'<rect x="27" y="20" width="10" height="8" rx="2" fill="#f2db84" stroke="#5d5739"/>':''));}
 if(key==='hair-style'){return svg('<path d="M13 23q0-14 11-14 11 0 11 14v5q-3 11-11 11-8 0-11-11Z" fill="#ecc39c" stroke="#906745" stroke-width="1.4"/><path d="'+hair[id]+'" fill="#815237" stroke="#523929" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 17q5-5 10-5" fill="none" stroke="#c49461" stroke-width="1.5" stroke-linecap="round"/>');}
 if(key==='fabric')return '<span class="swatch" style="background:'+cloth[id]+'"></span>';
 if(id==='none')return svg('<circle cx="24" cy="23" r="12" fill="#f1e5c9" stroke="#9f885e" stroke-width="2"/><path d="M17 30l14-14" stroke="#9f885e" stroke-width="2"/>');
 if(key==='glasses')return svg('<path d="M19 24h10" stroke="#67513e" stroke-width="3"/>'+[14,34].map(cx=>id==='roundGlasses'?'<circle cx="'+cx+'" cy="25" r="7" fill="#eadbc5" stroke="#67513e" stroke-width="2.5"/>':'<rect x="'+(cx-8)+'" y="19" width="16" height="11" rx="3" fill="#eadbc5" stroke="#67513e" stroke-width="2.5"/>').join(''));
 if(key==='beard')return svg('<path d="M13 14q0-7 11-7 11 0 11 7v10q-1 13-11 15-10-2-11-15Z" fill="#ecc39c" stroke="#906745" stroke-width="1.4"/><path d="'+({moustache:'M23 21q-6-4-10 4 8 2 11-1 3 3 11 1-4-8-10-4Z',goatee:'M20 28h8l2 7-6 5-6-5Z',full:'M13 22q3 7 11 5 8 2 11-5l-1 12-10 8-10-8Z',stubble:'M14 25q5 7 10 5 5 2 10-5l-2 9-8 5-8-5Z'}[id])+'" fill="#75523a"/>');
 if(key==='body-shape'){const d={Classic:'M17 14L12 18l-1 13 5 1 2-5v13h12V27l2 5 5-1-1-13-5-4Z',Esbelto:'M18 14l-4 4-1 13 4 1 2-5v13h10V27l2 5 4-1-1-13-4-4Z',Robusto:'M17 14 10 19v12l5 1 1-4-1 12h18l-1-12 1 4 5-1V19l-7-5Z',Forte:'M17 14l-9 4-1 12 6 2 5-7v15h12V25l5 7 6-2-1-12-9-4Z'}[id];return svg('<circle cx="24" cy="10" r="6" fill="#e6ba83"/><path d="'+d+'" fill="#829761" stroke="#566749" stroke-width="1.6"/>');}
 const accessory={
 Mochila:'M19 14v-3q5-7 10 0v3M14 19q0-5 5-5h10q5 0 5 5v19H14ZM17 28h14v8H17Z',
 Binoculo:'M11 14h8l3 13h4l3-13h8l4 19-5 5h-7l-5-6-5 6h-7l-5-5Z',Cantil:'M20 12h8v6q10 4 9 12-1 9-13 9t-13-9q-1-8 9-12Z',
 scarf:'M11 15q13 6 26 0v9l-11 3v13h-6V26l-9-3Z',shawl:'M10 13q14 11 28 0l4 13-18 11L6 26Z',apron:'M17 15h14v11l5 12q-12 5-24 0l5-12Z',vest:'M17 13l-7 4v22h12V24l-5-4Zm14 0 7 4v22H26V24l5-4Z',cord:'M8 25q16 8 32 0l-3 6-12 3-4 8-5-1 2-7-8-4Z'
 };
 if(accessory[id])return svg('<path d="'+accessory[id]+'" fill="#ad825a" stroke="#654831" stroke-width="2" stroke-linejoin="round"/>');
 return icon('shirt');
}
