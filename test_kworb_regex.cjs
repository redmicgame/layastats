const html = `<td class="text"><div><a href="../track/6b5P51m8xx2XA6U7sdNZ5E.html">Alone Again</a></div></td><td>227,203,457</td><td>44,296</td>`;
const regex = /<td class="text"><div><a href="\.\.\/track\/.*?\.html">([^<]+)<\/a><\/div><\/td><td>([0-9,]+)<\/td><td>([0-9,]+)<\/td>/g;
let match;
while ((match = regex.exec(html)) !== null) {
  console.log("Name:", match[1]);
  console.log("Total:", match[2]);
  console.log("Daily:", match[3]);
}
