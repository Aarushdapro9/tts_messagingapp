// References to released Pearson documents. No examination text is reproduced.
const root='https://qualifications.pearson.com/content/dam/pdf/International-GCSE/History/2017/Exam-materials/';
const papers={
 depth:{code:'4HI1/01',paper:root+'4hi1-01-que-20240516.pdf',scheme:root+'4hi1-01-rms-20240822.pdf'},
 russia:{code:'4HI1/02',paper:root+'4hi1-02-que-20240605.pdf',scheme:root+'4hi1-02-rms-20240822.pdf'},
 regionalDepth:{code:'4HI1/01R',paper:root+'4hi1-01r-que-20240516.pdf',scheme:root+'4hi1-01r-rms-20240822.pdf'},
 regionalRussia:{code:'4HI1/02R',paper:root+'4hi1-02r-que-20240605.pdf',scheme:root+'4hi1-02r-rms-20240822.pdf'},
 depth2023:{code:'4HI1/01',paper:root+'4hi1-01-que-20230519.pdf',scheme:root+'4hi1-01-rms-20230824.pdf'},
 russia2023:{code:'4HI1/02',paper:root+'4hi1-02-que-20230608.pdf',scheme:root+'4hi1-02-rms-20230824.pdf'},
 regionalDepth2023:{code:'4HI1/01R',paper:root+'4hi1-01r-que-20230519.pdf',scheme:root+'4hi1-01r-rms-20230824.pdf'},
 regionalRussia2023:{code:'4HI1/02R',paper:root+'4hi1-02r-que-20230608.pdf',scheme:root+'4hi1-02r-rms-20230824.pdf'},
};
const entries=[
 ['g3a','Germany','3(a)',6,'AO4','depth',8],['g3b','Germany','3(b)',8,'AO1 / AO2','depth',8],
 ['g3ci','Germany','3(c)(i)',16,'AO1 / AO2','depth',9],['g3cii','Germany','3(c)(ii)',16,'AO1 / AO2','depth',9],
 ['c6a','Cold War','6(a)',6,'AO4','depth',14],['c6b','Cold War','6(b)',8,'AO1 / AO2','depth',14],
 ['c6ci','Cold War','6(c)(i)',16,'AO1 / AO2','depth',15],['c6cii','Cold War','6(c)(ii)',16,'AO1 / AO2','depth',15],
 ['ra2a','Russia','A2(a)',6,'AO1','russia',6],['ra2b','Russia','A2(b)',8,'AO3','russia',6],
 ['ra2c','Russia','A2(c)',16,'AO3 / AO4','russia',7],
];
const typeFor=(suffix)=>suffix.endsWith('a') ? (suffix.startsWith('r')?'Features':'Impression') : suffix.endsWith('b') ? (suffix.startsWith('r')?'Source comparison':'Consequences') : (suffix.startsWith('r')?'Interpretation':'Evaluation');
const makeEntry=([suffix,topic,reference,marks,ao,paperKey,page],year,variant,keyOverride)=>{
 const paper=papers[keyOverride || paperKey];
 return {id:`${year}-jun-${variant==='Regional'?'r-':''}${suffix}`,year,series:'May/June',variant,topic,reference,marks,ao,type:typeFor(suffix),paperCode:paper.code,paperUrl:paper.paper+'#page='+page,schemeUrl:paper.scheme};
};
export const historyPpqCatalog=[
 ...entries.map((entry)=>makeEntry(entry,2024,'Standard')),
 ...entries.map((entry)=>makeEntry(entry,2024,'Regional',entry[5]==='depth'?'regionalDepth':'regionalRussia')),
 ...entries.filter((entry)=>entry[5]==='depth').map((entry)=>makeEntry(entry,2023,'Standard','depth2023')),
 ...entries.filter((entry)=>entry[5]==='russia').map((entry)=>makeEntry(entry,2023,'Standard','russia2023')),
 ...entries.map((entry)=>makeEntry(entry,2023,'Regional',entry[5]==='depth'?'regionalDepth2023':'regionalRussia2023')),
];
