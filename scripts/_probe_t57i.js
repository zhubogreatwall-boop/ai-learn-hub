const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('D:/hermes/state.db',{readOnly:true});
const q=(s,...a)=>db.prepare(s).all(...a);
// day-by-day msg counts for last 10 days + human msgs count
const rows=q(`SELECT date(timestamp,'unixepoch','+8 hours') d, role, COUNT(*) c FROM messages GROUP BY d, role ORDER BY d DESC LIMIT 30`);
const by={};
for(const r of rows){ by[r.d]=by[r.d]||{}; by[r.d][r.role]=r.c; }
console.log(JSON.stringify(by,null,0).slice(0,2000));
// last human messages older history count in window
const h=q("SELECT COUNT(*) c FROM messages WHERE role='user' AND content NOT LIKE '[IMPORTANT:%' AND content NOT LIKE '[The user sent%' AND timestamp>=1793127600 AND timestamp<1793214000");
console.log('realHumanInWindow',h[0].c);
// the gap from last human to window end
console.log('gapHours', ((1793163571.347211 - 1793163571.347211)/3600).toFixed(1));
