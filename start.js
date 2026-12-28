/* ---------- início ---------- */
const begin = d => { if (d?.U) Object.assign(U, d.U, { day: today() }); U.v = ''; inRoute = 1; fromHash(); boot(); loadJD() };
window.claude?.hot?.snapshot?.(() => { const { local, ...u } = U; return { U: u } });
window.claude?.hot?.ready ? claude.hot.ready(begin) : begin(window.claude?.hot?.data);
window.claude?.use?.('sample').then(s => { sample = s; soft() }).catch(() => { }); window.claude?.use?.('tts').then(t => tts = t).catch(() => { }); window.claude?.use?.('downloads').then(d => { dls = d; soft() }).catch(() => { });
window.speechSynthesis?.getVoices();
