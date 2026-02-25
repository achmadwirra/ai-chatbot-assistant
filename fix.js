const fs = require('fs');

function fix(file) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/const apiUrl = process\.env\.NEXT_PUBLIC_API_URL \|\| "http:\/\/localhost:5000\/api";\s+const uploadUrl = apiUrl\.endsWith\('\/api'\) \? apiUrl \+ "\/upload" : apiUrl\.replace\(\/\\\/api\$\/, ''\) \+ "\/api\/upload";\s+method: "POST",\s+credentials: "include",\s+body: formData,\s+\}\);\s+\}\);/, 
  `const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const uploadUrl = apiUrl.endsWith('/api') ? apiUrl + "/upload" : apiUrl.replace(/\\/api$/, '') + "/api/upload";
      
      const response = await fetch(uploadUrl, {
        method: "POST",
        credentials: "include",
        body: formData,
      });`);
  fs.writeFileSync(file, content);
}

fix('client/src/app/chat/page.tsx');
fix('client/src/app/chat/[id]/page.tsx');
