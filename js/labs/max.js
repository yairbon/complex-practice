import {LABS,openLab,refreshLab} from './_complex.js';
const l=LABS.find(x=>x.id==='max');
export default {...l,topics:l.topics||[l.freq].filter(Boolean),open:root=>{openLab('max',root);return refreshLab}};
