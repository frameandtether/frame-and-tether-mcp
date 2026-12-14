// Shared by the planning page and the read-only delivery tool. Each opening
// is independent. A usable orientation needs positive margin on both axes.
export function checkOpening(box, opening, clearance = 0, allowTipping = false) {
  const round = value => Number(value.toPrecision(12));
  const margin = (available, needed) => round(round(available) - round(needed + 2 * clearance));
  const sides = [['width','height'],['length','height'],['width','length'],
    ['height','width'],['length','width'],['height','length']].map(([horizontal,vertical]) => {
    const x = margin(opening.width, box[horizontal]);
    const y = margin(opening.height, box[vertical]);
    return {horizontal,vertical,extra_width:x,extra_height:y,margin:Math.min(x,y),
      tipped:vertical !== 'height',fits:x>0 && y>0};
  });
  const bySpace = (a,b) => b.margin-a.margin;
  const allowed = sides.filter(s=>!s.tipped || allowTipping).sort(bySpace);
  const passing = allowed.filter(s=>s.fits);
  const best = passing.find(s=>!s.tipped) || allowed[0];
  const side = sides.filter(s=>s.tipped && s.fits).sort(bySpace)[0];
  const status = best.fits ? (best.tipped?'side_pass':'upright_pass') :
    best.margin===0 ? 'no_margin' : side ? 'tipping_requires_approval' : 'blocked';
  return {status,best,possible_orientations:passing.map(s=>s.horizontal+' x '+s.vertical),
    side_option:!allowTipping && !best.fits && side ? side : null};
}

export const openingScript = "// Shared by the planning page and the read-only delivery tool. Each opening\n// is independent. A usable orientation needs positive margin on both axes.\nfunction checkOpening(box, opening, clearance = 0, allowTipping = false) {\n  const round = value => Number(value.toPrecision(12));\n  const margin = (available, needed) => round(round(available) - round(needed + 2 * clearance));\n  const sides = [['width','height'],['length','height'],['width','length'],\n    ['height','width'],['length','width'],['height','length']].map(([horizontal,vertical]) => {\n    const x = margin(opening.width, box[horizontal]);\n    const y = margin(opening.height, box[vertical]);\n    return {horizontal,vertical,extra_width:x,extra_height:y,margin:Math.min(x,y),\n      tipped:vertical !== 'height',fits:x>0 && y>0};\n  });\n  const bySpace = (a,b) => b.margin-a.margin;\n  const allowed = sides.filter(s=>!s.tipped || allowTipping).sort(bySpace);\n  const passing = allowed.filter(s=>s.fits);\n  const best = passing.find(s=>!s.tipped) || allowed[0];\n  const side = sides.filter(s=>s.tipped && s.fits).sort(bySpace)[0];\n  const status = best.fits ? (best.tipped?'side_pass':'upright_pass') :\n    best.margin===0 ? 'no_margin' : side ? 'tipping_requires_approval' : 'blocked';\n  return {status,best,possible_orientations:passing.map(s=>s.horizontal+' x '+s.vertical),\n    side_option:!allowTipping && !best.fits && side ? side : null};\n}\n";
