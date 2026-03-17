export class AtlanMCP {
  toolsConfig() {
    const restricted = (process.env.RESTRICTED_TOOLS || '').split(',').map(s => s.trim()).filter(Boolean);
    const allowedTools = restricted.length ? restricted : ['fs.read', 'fs.write', 'bash.run', 'git.*', 'http.fetch', 'editor'];
    const mcpServers = {
      atlan: {
        command: 'uvx',
        args: ['atlan-mcp'],
        env: {
          ATLAN_API_KEY: process.env.ATLAN_API_KEY || '',
          ATLAN_BASE_URL: process.env.ATLAN_BASE_URL || 'https://app.atlan.com',
          ATLAN_AGENT_ID: process.env.ATLAN_AGENT_ID || ''
        }
      }
    };
    return { allowedTools, mcpServers };
  }

  status() {
    const vars = ['ATLAN_API_KEY', 'ATLAN_BASE_URL', 'ATLAN_AGENT_ID'];
    const env = Object.fromEntries(vars.map(k => [k, process.env[k] ? 'set' : 'missing']));
    return { env, restricted: process.env.RESTRICTED_TOOLS || '' };
  }
}
