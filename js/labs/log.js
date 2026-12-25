import {LABS,openLab,refreshLab} from './_complex.js';
const l=LABS.find(x=>x.id==='log');
export default {...l,topics:l.topics||[l.freq].filter(Boolean),open:root=>{openLab('log',root);return refreshLab}};
