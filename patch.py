import re

def patch_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # Update Message interface
    content = re.sub(r'  content: string;\n}', r'  content: string;\n  attachments?: { url: string; mimeType: string; }[];\n}', content)

    # Update states
    content = re.sub(r'const \[isLoading, setIsLoading\] = useState\(false\);', r'const [isLoading, setIsLoading] = useState(false);\n  const [isUploading, setIsUploading] = useState(false);\n  const [attachments, setAttachments] = useState<{ url: string; mimeType: string; }[]>([]);\n  const fileInputRef = useRef<HTMLInputElement>(null);', content)

    # Update handleSend (remove old empty check)
    content = re.sub(r'if \(!input\.trim\(\) \|\| isLoading\) return;', r'if ((!input.trim() && attachments.length === 0) || isLoading || isUploading) return;', content)

    # Update userMessage creation
    content = re.sub(r'const userMessage: Message = { role: "user", content: input };\n    const newConversation = \[\.\.\.messages, userMessage\];', r'const userMessage: Message = { role: "user", content: input };\n    if (attachments.length > 0) {\n      userMessage.attachments = attachments;\n    }\n    const newConversation = [...messages, userMessage];', content)

    # Reset attachments
    content = re.sub(r'setInput\(""\);', r'setInput("");\n    setAttachments([]);', content)

    # Add handleFileChange before return
    upload_fn = """
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError("Only JPEG, PNG, and WebP images are supported.");
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const uploadUrl = apiUrl.replace(/\\/api$/, '') + "/upload";
      
      const response = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload image.");
      }

      const data = await response.json();
      setAttachments(prev => [...prev, { url: data.url, mimeType: data.mimeType || file.type }]);
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.message || "Failed to upload image.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return ("""
    content = content.replace('  return (', upload_fn)

    # Update message rendering
    render_attachment = """>
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {msg.attachments.map((att, i) => (
                    <img key={i} src={att.url} alt="Attachment" className="max-w-xs rounded-lg object-contain bg-white/10" />
                  ))}
                </div>
              )}"""
    content = re.sub(r'className={`max-w-\[80%\][^>]*\n\s*>`', lambda m: m.group(0) + render_attachment, content)
    # The regex above might be too complex, let's just do a string replacement
    old_msg_div = '          >\n              <div className="whitespace-pre-wrap leading-relaxed">'
    new_msg_div = '          >\n              {msg.attachments && msg.attachments.length > 0 && (\n                <div className="flex flex-wrap gap-2 mb-2">\n                  {msg.attachments.map((att, i) => (\n                    <img key={i} src={att.url} alt="Attachment" className="max-w-xs rounded-lg object-contain bg-white/10" />\n                  ))}\n                </div>\n              )}\n              <div className="whitespace-pre-wrap leading-relaxed">'
    content = content.replace(old_msg_div, new_msg_div)

    # Update input form
    old_form = '<form onSubmit={handleSend} className="relative">'
    new_form = """{attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2 p-2 bg-gray-50 rounded-lg">
            {attachments.map((att, i) => (
              <div key={i} className="relative group">
                <img src={att.url} alt="Preview" className="h-16 w-16 object-cover rounded shadow-sm border border-gray-200" />
                <button
                  type="button"
                  onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                >
                  <AlertCircle size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handleSend} className="relative flex items-end gap-2">
          <input 
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isUploading}
            className="flex-shrink-0 p-3 mb-0.5 text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded-xl transition-colors disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
          </button>
          <div className="relative flex-1">"""
    content = content.replace(old_form, new_form)

    # Replace end of form to close the div
    content = content.replace('</form>', '</div>\n        </form>')

    # Update submit button disabled state
    content = content.replace('disabled={isLoading || !input.trim()}', 'disabled={isLoading || isUploading || (!input.trim() && attachments.length === 0)}')
    content = content.replace('{isLoading ? (', '{isLoading || isUploading ? (')

    with open(filepath, 'w') as f:
        f.write(content)

patch_file('/mnt/d/project/ai-chatbot-assistant/client/src/app/chat/page.tsx')
patch_file('/mnt/d/project/ai-chatbot-assistant/client/src/app/chat/[id]/page.tsx')
