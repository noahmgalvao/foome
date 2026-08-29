const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

const oldEffects = `  useEffect(() => { localStorage.setItem('foome_last_location', activeLocation); }, [activeLocation]);
  useEffect(() => { localStorage.setItem('foome_last_tags', JSON.stringify(activeTags)); }, [activeTags]);
  useEffect(() => { localStorage.setItem('foome_last_post_cat', newPostCategory); }, [newPostCategory]);
  useEffect(() => { localStorage.setItem('foome_last_post_type', postType); }, [postType]);
`;

code = code.replace(oldEffects, "");

const anchor = "const [showCustomTagInput, setShowCustomTagInput] = useState(false);";
const replacement = anchor + "\n" + oldEffects;

code = code.replace(anchor, replacement);
fs.writeFileSync('App.tsx', code);
