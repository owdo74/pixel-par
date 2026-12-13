// Person-style play test for hole designs. Run it in the browser console (or a browser tool) with the game open:
//   1. paste this file in   2. playtest(COURSES[0].holes[4])
// It returns sorted shot counts for 15 rounds; 99 means "not in after 10 shots". Aim for the middle number to equal par.
// It is the game's par robot (botShots) with two changes: the chosen shot is played with wobbly aim and power, and a
// brick costs about a shot instead of being free. The plain robot times moving sails perfectly, so never trust it alone.
{
  let src = botShots.toString().replace('function botShots', 'function person');
  const swap = (a, b) => { if (!src.includes(a)) throw new Error('botShots has changed, update playtest.js: ' + a); src = src.replace(a, b); };
  swap('    sim(ba, bp);\n', '    sim(ba + (rnd() + rnd() - 1) * 0.07, Math.max(0.08, Math.min(1, bp * (1 + (rnd() + rnd() - 1) * 0.12))));\n');
  swap('dist[nr][nc] > dist[r][c] + 1) { dist[nr][nc] = dist[r][c] + 1; q.push([nc, nr]); }',
    'dist[nr][nc] > dist[r][c] + (isBrick(t) ? 14 : 1)) { dist[nr][nc] = dist[r][c] + (isBrick(t) ? 14 : 1); q.push([nc, nr]); }');
  // diagonal walls block the robot's route, as they block the ball
  swap('t !== \'w\' && t !== \'x\' && !logAt', 't !== \'w\' && t !== \'x\' && !(L.triDiag && isDiag(t)) && !logAt');
  window.person = (0, eval)('(' + src + ')');
  window.playtest = (hole, rounds = 15) => Array.from({ length: rounds }, (_, k) => person(hole, (k + 1) * 7919)).sort((a, b) => a - b).join(',');
}
