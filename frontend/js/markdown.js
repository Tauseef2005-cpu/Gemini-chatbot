/* Client Markdown Parser & Code Syntax Highlighter Interface */

export const markdown = {
  render(text) {
    if (!text) return '';

    let html = text;

    // 1. Escape HTML symbols to protect against injection, but allow our custom markers
    html = html
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // 2. Parse Code blocks: ```language ... ```
    const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
    html = html.replace(codeBlockRegex, (match, lang, code) => {
      const escapedCode = code.trim();
      const codeId = 'code-' + Math.random().toString(36).substring(2, 9);
      
      return `
        <div class="code-container" style="
          margin: 16px 0; 
          border: 1px solid var(--glass-border); 
          border-radius: var(--radius-sm); 
          background: rgba(0, 0, 0, 0.4); 
          overflow: hidden;
        ">
          <!-- Code Block Header -->
          <div class="code-header" style="
            display: flex; 
            align-items: center; 
            justify-content: space-between; 
            padding: 8px 16px; 
            background: rgba(255, 255, 255, 0.03); 
            border-bottom: 1px solid var(--glass-border);
            font-size: 12px;
            font-family: var(--font-secondary);
          ">
            <span style="text-transform: uppercase; color: var(--accent-cyan); font-weight: 600;">${lang || 'text'}</span>
            <div style="display: flex; gap: 8px;">
              <button class="code-copy-btn btn" style="padding: 2px 8px; font-size: 10px;">Copy</button>
              <button class="code-download-btn btn" style="padding: 2px 8px; font-size: 10px;">Download</button>
            </div>
          </div>
          <!-- Code viewport -->
          <pre style="
            margin: 0; 
            padding: 16px; 
            overflow-x: auto; 
            font-family: var(--font-mono); 
            font-size: 13px; 
            line-height: 1.5;
            color: #f3f4f6;
          "><code id="${codeId}">${escapedCode}</code></pre>
        </div>
      `;
    });

    // 3. Parse inline code: `code`
    html = html.replace(/`([^`]+)`/g, '<code style="background: rgba(255, 255, 255, 0.08); padding: 2px 6px; border-radius: var(--radius-sm); font-family: var(--font-mono); font-size: 13px; color: var(--accent-cyan);">$1</code>');

    // 4. Parse Tables
    const tableRegex = /\|(.+)\|[\r\n]+\|([-:\s|]+)\|[\r\n]+((?:\|.+\|[\r\n]*)+)/g;
    html = html.replace(tableRegex, (match, header, separator, body) => {
      const headers = header.split('|').map(h => h.trim()).filter(Boolean);
      const rows = body.split('\n').filter(Boolean).map(row => 
        row.split('|').map(cell => cell.trim()).filter(Boolean)
      );

      const headerHTML = `<thead><tr>${headers.map(h => `<th style="padding: 8px 12px; border-bottom: 2px solid var(--glass-border); text-align: left; font-weight: 600;">${h}</th>`).join('')}</tr></thead>`;
      const bodyHTML = `<tbody>${rows.map(row => 
        `<tr>${row.map(cell => `<td style="padding: 8px 12px; border-bottom: 1px solid var(--glass-border);">${cell}</td>`).join('')}</tr>`
      ).join('')}</tbody>`;

      return `
        <div style="overflow-x: auto; margin: 16px 0;">
          <table class="glass-table" style="
            width: 100%; 
            border-collapse: collapse; 
            font-size: 14px; 
            background: rgba(255, 255, 255, 0.01);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-sm);
          ">
            ${headerHTML}
            ${bodyHTML}
          </table>
        </div>
      `;
    });

    // 5. Headers: #, ##, ###
    html = html
      .replace(/^### (.*$)/gim, '<h3 style="font-size:16px; margin: 16px 0 8px 0; font-weight:600; color: var(--text-white);">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 style="font-size:18px; margin: 20px 0 10px 0; font-weight:600; color: var(--text-white);">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 style="font-size:22px; margin: 24px 0 12px 0; font-weight:700; color: var(--text-white);">$1</h1>');

    // 6. Bold/Italic
    html = html
      .replace(/\*\*([^*]+)\*\*/g, '<strong style="color: var(--text-white);">$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');

    // 7. Bullet lists: - item or * item
    html = html.replace(/^\s*[-*]\s+(.*)$/gim, '<li style="margin-left: 20px; margin-bottom: 4px;">$1</li>');
    // Wrap lists in ul
    html = html.replace(/((?:<li[^>]*>.*?<\/li>\s*)+)/g, '<ul style="margin: 12px 0;">$1</ul>');

    // 8. Linebreaks
    html = html.replace(/\n/g, '<br>');

    // Restore syntax tags that were escaped incorrectly in HTML blocks
    html = html
      .replace(/&amp;lt;/g, '&lt;')
      .replace(/&amp;gt;/g, '&gt;')
      .replace(/&amp;quot;/g, '&quot;')
      .replace(/&amp;amp;/g, '&amp;');

    return html;
  }
};
