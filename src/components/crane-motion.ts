// Seconds from the start of the loop. Reverse the trips to dismantle the
// extension from the top down and restore the original stack at the depot.
export const constructionDuration = 80;
const mirror = (time: number) => constructionDuration - time;
const percent = (time: number) => `${time * 100 / constructionDuration}%`;

const travel: string[] = [];
const sway: string[] = [];
const transfers: string[] = [];

function pose(time: number, properties: string) {
  travel.push(`${percent(time)},${percent(mirror(time))}{${properties}}`);
}

function dock(time: number, side: 'west' | 'east', depth = '2') {
  pose(time, `
    --crane-turn:${side === 'west' ? -1 : 1};
    --crane-pitch:0;
    --crane-trolley:var(--${side}-trolley);
    --crane-depth:${depth};
  `);
}

// Each switch happens while the hook is stationary. Use steps(1,end) on
// these animations so a module only appears in one place at any instant.
function visibility(name: string, initial: boolean, ...switches: number[]) {
  const frames = [0, ...switches].map((time, index) => {
    const visible = index % 2 === 0 ? initial : !initial;
    return `${percent(time)}{visibility:${visible ? 'visible' : 'hidden'}}`;
  });
  transfers.push(`@keyframes crane-${name}{${frames.join('')}100%{visibility:${initial ? 'visible' : 'hidden'}}}`);
}

for (let floor = 1; floor <= 3; floor++) {
  const pickup = 1 + (floor - 1) * 14;
  const drop = pickup + 7;
  const supply = `var(--supply-depth-${floor})`;
  const build = `var(--build-depth-${floor})`;

  dock(floor === 1 ? 0 : pickup - .5, 'west', supply);
  dock(pickup + .5, 'west', supply);
  dock(pickup + 2, 'west');
  // Only key the pitch at mid-turn so the trolley sweeps through the
  // centre without coming to a stop above the mast.
  pose(pickup + 3.5, '--crane-pitch:-.28');
  dock(drop - 2, 'east');
  dock(drop - .5, 'east', build);
  dock(drop + .5, 'east', build);
  dock(drop + 2, 'east');
  if (floor < 3) {
    pose(drop + 3.5, '--crane-pitch:-.28');
    dock(drop + 5, 'west');
  }

  // The returning load travels west, so its pendulum motion is mirrored.
  function swing(time: number, angle: number) {
    sway.push(`${percent(time)},${percent(mirror(time))}{transform:rotate(${angle}deg)}`);
  }
  swing(pickup, 0);
  swing(pickup + 2.75, 5);
  swing(drop - 2, -4);
  swing(drop - 1, 1);
  swing(drop - .5, 0);
  swing(drop, 0);

  visibility(`supply-${floor}`, true, pickup, mirror(pickup));
  visibility(`cargo-${floor}`, false, pickup, drop, mirror(drop), mirror(pickup));
  visibility(`floor-${floor}`, false, drop, mirror(drop));
  transfers.push(`@keyframes crane-join-${floor} {
    0%, ${percent(drop)}, ${percent(drop + .48)}, 100% { opacity: 0 }
    ${percent(drop + .12)} { opacity: 1 }
    ${percent(drop + .25)} { opacity: .3 }
  }`);
}

export const craneKeyframes = `
  @keyframes crane-travel { ${travel.join('')} }
  @keyframes crane-load-sway { ${sway.join('')} }
  ${transfers.join('\n')}
`;
