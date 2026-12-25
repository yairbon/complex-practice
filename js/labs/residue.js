import {LABS,openLab,refreshLab} from './_complex.js';
const l=LABS.find(x=>x.id==='residue');
export default {...l,topics:l.topics||[l.freq].filter(Boolean),open:root=>{openLab('residue',root);return refreshLab}};
