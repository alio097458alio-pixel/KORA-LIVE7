// Cloudflare Worker — المسار: /api/matches — المفتاح في Secret باسم RAPIDAPI_KEY
const HOST = 'football-live-streaming-api.p.rapidapi.com';
const AR = {
 // الدوريات
 'Premier League':'الدوري الإنجليزي الممتاز','La Liga':'الدوري الإسباني','Serie A':'الدوري الإيطالي',
 'Bundesliga':'الدوري الألماني','Ligue 1':'الدوري الفرنسي','UEFA Champions League':'دوري أبطال أوروبا',
 'Champions League':'دوري أبطال أوروبا','Europa League':'الدوري الأوروبي','Egyptian Premier League':'الدوري المصري',
 'Saudi Pro League':'دوري روشن السعودي','CAF Champions League':'دوري أبطال أفريقيا',
 // الفرق (أضف ما تحتاجه)
 'Al Ahly':'الأهلي','Zamalek':'الزمالك','Pyramids':'بيراميدز','Al Hilal':'الهلال','Al Nassr':'النصر','Al Ittihad':'الاتحاد',
 'Manchester United':'مانشستر يونايتد','Manchester City':'مانشستر سيتي','Liverpool':'ليفربول','Arsenal':'أرسنال',
 'Chelsea':'تشيلسي','Tottenham':'توتنهام','Aston Villa':'أستون فيلا','Newcastle United':'نيوكاسل',
 'Real Madrid':'ريال مدريد','Barcelona':'برشلونة','Atletico Madrid':'أتلتيكو مدريد',
 'Juventus':'يوفنتوس','Inter':'إنتر','AC Milan':'ميلان','Napoli':'نابولي','Roma':'روما',
 'Bayern Munich':'بايرن ميونخ','Borussia Dortmund':'بوروسيا دورتموند','Paris Saint-Germain':'باريس سان جيرمان','Marseille':'مارسيليا'
};
const ar = n => AR[n] || n || '';

export default {
  async fetch(req, env, ctx) {
    if (new URL(req.url).pathname !== '/api/matches') return new Response('Not found', { status: 404 });
    const key = new Request(new URL('/api/matches', req.url));
    const hit = await caches.default.match(key);
    if (hit) return hit;
    const all = [];
    for (let page = 1; page <= 3; page++) {
      const r = await fetch(`https://${HOST}/matches?page=${page}`, {
        headers: { 'x-rapidapi-host': HOST, 'x-rapidapi-key': env.f21513f461mshbb73f8a3498b762p1c3613jsnf7e9a449c881 }
      });
      if (!r.ok) return Response.json({ error: r.status }, { status: 502 });
      const d = await r.json();
      // لا نمرر حقل servers إطلاقًا
      for (const m of d.matches || []) all.push({
        time: Number(m.match_time), status: m.match_status,
        home: ar(m.home_team_name), away: ar(m.away_team_name),
        hl: m.home_team_logo, al: m.away_team_logo,
        hs: m.homeTeamScore, as: m.awayTeamScore,
        league: ar(m.league_name), ll: m.league_logo
      });
      if (!d.pagination?.hasNext) break;
    }
    const res = Response.json({ matches: all }, { headers: { 'cache-control': 'public, max-age=300' } });
    ctx.waitUntil(caches.default.put(key, res.clone()));
    return res;
  }
};
