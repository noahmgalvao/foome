const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

code = code.replace(
  /localStorage\.setItem\('foome_posts_v8', JSON\.stringify\(posts\)\);/g,
  ""
);
code = code.replace(
  /localStorage\.setItem\('foome_profile_v1', JSON\.stringify\(userProfile\)\);/g,
  "localStorage.setItem('foome_profile_v1', JSON.stringify(userProfile));\n            localStorage.setItem('foome_mixed_enabled', JSON.stringify(mixedModeEnabled));"
);
code = code.replace(
  /\[posts, savedPosts/g,
  "[savedPosts"
);
code = code.replace(
  /\]\);/g,
  ", mixedModeEnabled]);"
);

fs.writeFileSync('App.tsx', code);
