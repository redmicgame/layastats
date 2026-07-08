const html = `<td class="text"><div><a href="https://open.spotify.com/track/72KBjM7YAZjT02sEmpvPcY" target="_blank">Alone Again</a></div></td><td>227,203,457</td><td>44,296</td></tr>`;
const regex = /<td class="text"><div><a href="[^"]+"(?: target="_blank")?>([^<]+)<\/a><\/div><\/td><td>([0-9,]+)<\/td><td>([0-9,]+)<\/td>/g;
console.log(regex.exec(html));
