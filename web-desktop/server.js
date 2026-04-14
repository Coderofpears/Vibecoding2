const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const { exec, spawn, execSync } = require('child_process');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

const PORT = process.env.PORT || 3000;

// ===== VIRTUAL FILESYSTEM WITH PERSISTENCE =====
const STORAGE_KEY = 'vibecode-fs';

// Initialize filesystem
function initFS() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try { return JSON.parse(stored); } catch { }
  }
  
  return {
    '/': { type: 'dir', children: {} },
    '/home': { type: 'dir', children: {} },
    '/home/vibecode': { type: 'dir', children: {
      'Desktop': { type: 'dir', children: {
        'welcome.txt': { type: 'file', content: 'Welcome to VibeCode OS!\n\nTry the terminal: ls, cd, mkdir, touch, cat\n\nType "help" for more commands.' }
      }},
      'Documents': { type: 'dir', children: {
        'notes.txt': { type: 'file', content: 'My Notes\n========\n\nMy first note in VibeCode OS!' },
        'readme.txt': { type: 'file', content: 'VibeCode OS\nA web-based operating system\n\nVisit localhost:3000' }
      }},
      'Downloads': { type: 'dir', children: {} },
      'Pictures': { type: 'dir', children: {} },
      'Music': { type: 'dir', children: {} },
      'Videos': { type: 'dir', children: {} },
      '.bashrc': { type: 'file', content: '# ~/.bashrc\nexport PS1="\\u@\\h:\\w\\$ "\nexport EDITOR=nano\nalias ll="ls -la"\nalias la="ls -a"\n' }
    }},
    '/etc': { type: 'dir', children: {
      'hostname': { type: 'file', content: 'vibecode' },
      'os-release': { type: 'file', content: 'NAME="VibeCode OS"\nVERSION="1.0.0"' },
      'passwd': { type: 'file', content: 'root:x:0:0:root:/root:/bin/bash\nvibecode:x:1000:1000::/home/vibecode:/bin/bash' }
    }},
    '/var': { type: 'dir', children: {} },
    '/tmp': { type: 'dir', children: {} },
    '/usr': { type: 'dir', children: {} },
    '/bin': { type: 'dir', children: {} },
    '/sbin': { type: 'dir', children: {} },
    '/dev': { type: 'dir', children: {} },
    '/proc': { type: 'dir', children: {} },
  };
}

// Get home directory for vibecode user
let currentDir = '/home/vibecode';
let envVars = {
  HOME: '/home/vibecode',
  USER: 'vibecode',
  HOSTNAME: 'vibecode',
  SHELL: '/bin/bash',
  PATH: '/usr/local/bin:/usr/bin:/bin:/usr/games',
  TERM: 'xterm-256color',
  LANG: 'en_US.UTF-8',
  PWD: '/home/vibecode',
};

// Command history
let commandHistory = [];
let historyIndex = -1;

// ===== FILESYSTEM OPERATIONS =====
function getNode(fullPath) {
  const parts = fullPath.split('/').filter(Boolean);
  let node = filesystem['/'];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      // Navigate up
    } else if (node.children && node.children[part]) {
      node = node.children[part];
    } else {
      return null;
    }
  }
  return node;
}

function resolvePath(inputPath) {
  if (!inputPath || inputPath === '/') return '/';
  if (inputPath.startsWith('/')) return inputPath;
  if (inputPath.startsWith('~/')) return '/home/vibecode/' + inputPath.slice(2);
  
  // Relative to currentDir
  let resolved = currentDir === '/' ? '/' + inputPath : currentDir + '/' + inputPath;
  // Resolve ..
  while (resolved.includes('/..')) {
    resolved = resolved.replace(/\/[^/]+\/\.\./, '/');
  }
  return resolved || '/';
}

function listDir(dirPath) {
  const node = getNode(dirPath);
  if (!node || node.type !== 'dir') return [];
  return Object.entries(node.children || {}).map(([name, child]) => ({
    name,
    type: child.type,
    size: child.content ? child.content.length : 0,
    modified: child.modified || Date.now()
  }));
}

function readFile(filePath) {
  const node = getNode(filePath);
  if (!node || node.type !== 'file') return null;
  return node.content;
}

function writeFile(filePath, content) {
  const fullPath = resolvePath(filePath);
  const parts = fullPath.split('/').filter(Boolean);
  const fileName = parts.pop();
  let parent = getNode('/' + parts.join('/'));
  
  if (!parent || parent.type !== 'dir') return false;
  if (!parent.children) parent.children = {};
  
  parent.children[fileName] = {
    type: 'file',
    content,
    modified: Date.now(),
    created: parent.children[fileName]?.created || Date.now()
  };
  return true;
}

function mkDir(dirPath) {
  const fullPath = resolvePath(dirPath);
  const parts = fullPath.split('/').filter(Boolean);
  const dirName = parts.pop();
  let parent = getNode('/' + parts.join('/'));
  
  if (!parent || parent.type !== 'dir') return false;
  if (!parent.children) parent.children = {};
  
  parent.children[dirName] = {
    type: 'dir',
    children: {},
    modified: Date.now()
  };
  return true;
}

function deleteNode(nodePath) {
  const fullPath = resolvePath(nodePath);
  const parts = fullPath.split('/').filter(Boolean);
  const nodeName = parts.pop();
  let parent = getNode('/' + parts.join('/'));
  
  if (!parent || !parent.children || !parent.children[nodeName]) return false;
  delete parent.children[nodeName];
  return true;
}

function renameNode(oldPath, newName) {
  const fullPath = resolvePath(oldPath);
  const parts = fullPath.split('/').filter(Boolean);
  const oldName = parts.pop();
  let parent = getNode('/' + parts.join('/'));
  
  if (!parent || !parent.children || !parent.children[oldName]) return false;
  if (parent.children[newName]) return false; // Already exists
  
  parent.children[newName] = parent.children[oldName];
  delete parent.children[oldName];
  return true;
}

// ===== COMMAND EXECUTION =====
function execute(cmd) {
  const trimmed = cmd.trim();
  if (!trimmed) return { output: '', type: 'command' };
  
  // Save to history
  commandHistory.push(trimmed);
  historyIndex = commandHistory.length;
  
  const parts = trimmed.split(/\s+/);
  const command = parts[0];
  const args = parts.slice(1);
  
  let output = '';
  let type = 'output';
  
  switch (command) {
    case 'echo':
      output = args.join(' ');
      break;
      
    case 'clear':
      return { output: '\x1b[2J\x1b[H', type: 'clear' };
      
    case 'pwd':
      output = currentDir;
      break;
      
    case 'cd':
      if (!args[0] || args[0] === '~' || args[0] === '$HOME') {
        currentDir = '/home/vibecode';
      } else if (args[0] === '-') {
        currentDir = envVars.OLDPWD || currentDir;
      } else {
        const target = resolvePath(args[0]);
        const node = getNode(target);
        if (!node) output = `cd: ${args[0]}: No such file or directory`;
        else if (node.type !== 'directory') output = `cd: ${args[0]}: Not a directory`;
        else {
          envVars.OLDPWD = currentDir;
          currentDir = target;
        }
      }
      envVars.PWD = currentDir;
      break;
      
    case 'ls':
      const showAll = args.includes('-a') || args.includes('-la') || args.includes('-al');
      const showLong = args.includes('-l') || args.includes('-la') || args.includes('-al');
      const long = args.includes('-l') || args.includes('-la');
      const target = args.find(a => !a.startsWith('-')) || currentDir;
      const dirPath = resolvePath(target);
      const items = listDir(dirPath);
      
      if (!items.length) { output = ''; }
      else if (long || showLong) {
        // Type, perms, links, owner, group, size, date, name
        output = items
          .filter(i => showAll || !i.name.startsWith('.'))
          .map(i => {
            const type = i.type === 'dir' ? 'd' : '-';
            const perms = i.type === 'dir' ? 'rwxr-xr-x' : 'rw-r--r--';
            const size = String(i.size).padStart(6);
            const date = new Date(i.modified).toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
            return `${type}${perms}  1 vibecode vibecode ${size} ${date} ${i.name}`;
          })
          .join('\n');
      } else {
        output = items
          .filter(i => showAll || !i.name.startsWith('.'))
          .map(i => i.type === 'dir' ? i.name + '/' : i.name)
          .join('  ');
      }
      break;
      
    case 'mkdir':
      if (!args[0]) output = 'mkdir: missing operand';
      else if (mkDir(args[0])) output = '';
      else output = `mkdir: cannot create directory '${args[0]}'`;
      break;
      
    case 'touch':
      if (!args[0]) output = 'touch: missing file operand';
      else if (writeFile(args[0], '')) output = '';
      else output = `touch: cannot touch '${args[0]}'`;
      break;
      
    case 'cat':
      if (!args[0]) output = 'cat: missing file operand';
      else {
        const content = readFile(resolvePath(args[0]));
        if (content === null) output = `cat: ${args[0]}: No such file or directory`;
        else output = content;
      }
      break;
      
    case 'rm':
      const rmPath = resolvePath(args[1] || args[0]);
      if (!args[0]) output = 'rm: missing operand';
      else if (args[0] === '-rf' || args[0] === '-r') {
        if (deleteNode(rmPath)) output = '';
        else output = `rm: cannot remove '${args[1]}': No such file or directory`;
      } else if (deleteNode(rmPath)) output = '';
      else output = `rm: cannot remove '${args[0]}': No such file or directory`;
      break;
      
    case 'mv':
      if (args.length < 2) output = 'mv: missing destination operand';
      else if (renameNode(args[0], args[1])) output = '';
      else output = `mv: cannot move '${args[0]}': No such file or directory`;
      break;
      
    case 'cp':
      if (args.length < 2) output = 'cp: missing destination file operand';
      else {
        const srcContent = readFile(resolvePath(args[0]));
        if (srcContent === null) output = `cp: cannot stat '${args[0]}': No such file or directory`;
        else if (writeFile(args[1], srcContent)) output = '';
        else output = `cp: cannot copy '${args[0]}'`;
      }
      break;
      
    case 'chmod':
      output = 'chmod: permission denied (virtual filesystem)';
      break;
      
    case 'whoami':
      output = 'vibecode';
      break;
      
    case 'hostname':
      if (args[0]) {
        writeFile('/etc/hostname', args[0]);
        envVars.HOSTNAME = args[0];
      }
      output = envVars.HOSTNAME;
      break;
      
    case 'uname':
      if (args.includes('-a')) {
        output = 'Linux vibecode 6.8.0-vibecode #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux';
      } else {
        output = 'Linux';
      }
      break;
      
    case 'date':
      output = new Date().toString();
      break;
      
    case 'uptime':
      output = ' 12:00:00 up 0:00, 1 user, load average: 0.0, 0.0, 0.0';
      break;
      
    case 'df':
      output = `Filesystem      Size  Used Avail Use% Mounted on
tmpfs            16G     0   16G   0% /dev/shm
/dev/sda1       20G  1.2G   18G   6% /`;
      break;
      
    case 'free':
      output = `              total        used        free      shared  buff/cache   available
Mem:        33554432     2048000    31333632      163840     131072    31000000
Swap:             0           0           0`;
      break;
      
    case 'ps':
      output = `  PID TTY          TIME CMD
    1 ?        00:00:00 systemd
  512 ?        00:00:00 systemd-journald
  700 ?        00:00:00 web-desktop
  800 ?        00:00:00 nginx`;
      break;
      
    case 'kill':
      output = 'kill: functionality not available in web terminal';
      break;
      
    case 'neofetch':
      output = `
                    ▄█████████████▄▄
                   ▐███▀▀▀▀▀▀▀▀▀▀███▌
                  ▐██▌               ▐██▌
                  ▐██▌ ████████████ ▐██▌
                  ▐██▌ ██ ▄▄▄▄▄ ██ ▐██▌
                  ▐██▌ ██▀▀▀▀▀▀▀█▌ ▐██▌
                  ▐██▌ ████████████  ▐██▌
                   ▀█████████████████▀
         _   _                  _   _
        | \\ | | ___ _   _  __| | | | |_ __ _  __| | ___
        |  \\| |/ _ \\ | | |/ _\` | | __| | | |/ _\` |/ _ \\
        | |\\  |  __/ |_| | (_| | | |_| |_| | | (_| |  __/
        |_| \\_|\\___|\\__,_|\\__,_|_|\\__|\\__,_|\\__,_|\\___|
        ----------------
        OS: VibeCode OS 1.0.0 x86_64
        Host: Web Desktop
        Kernel: 6.8.0-vibecode
        Uptime: 0 hours, 0 mins
        Shell: bash 5.2.21
        Resolution: ${typeof window !== 'undefined' ? window.innerWidth + 'x' + window.innerHeight : '1920x1080'}
        DE: VibeCode Web Desktop
        WM: VibeCode WM
        Terminal: web-terminal
        CPU: WebASM Virtual (32) @ 5.8GHz
        GPU: WebGL Virtual
        Memory: 16384 MB / 32768 MB`;
      break;
      
    case 'ifconfig':
      output = `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 192.168.1.100  netmask 255.255.255.0  broadcast 192.168.1.255
        ether 00:11:22:33:44:55  txqueuelen 1000  (Ethernet)
        RX packages 12345  bytes 1234567 (1.2 MB)
        TX packets 6789  bytes 987654 (987.6 KB)`;
      break;
      
    case 'ping':
      if (!args[0]) output = 'ping: usage: ping <host>';
      else output = `PING ${args[0]} (${args[0]}.1) 56(84) bytes of data.
64 bytes from ${args[0]}: icmp_seq=1 ttl=64 time=0.5 ms
64 bytes from ${args[0]}: icmp_seq=2 ttl=64 time=0.4 ms
64 bytes from ${args[0]}: icmp_seq=3 ttl=64 time=0.4 ms

--- ${args[0]} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2000ms`;
      break;
      
    case 'curl':
      if (!args[0]) output = 'curl: no URL specified';
      else output = `curl: (6) Could not resolve host: ${args[0]}`;
      break;
      
    case 'wget':
      if (!args[0]) output = 'wget: missing URL';
      else output = `wget: missing URL
Usage: wget [OPTION]... [URL]...`;
      break;
      
    case 'man':
      output = `Manual pages not available.
Type 'help' for available commands.`;
      break;
      
    case 'help':
      output = `VibeCode OS Commands:
  
  File Operations:
    ls [-la] [path]     List directory contents
    cd [path]           Change directory
    pwd                 Print working directory
    mkdir <dir>         Create directory
    touch <file>        Create file
    cat <file>         Display file contents
    rm [-rf] <path>    Remove file/directory
    mv <src> <dst>      Rename/move file
    cp <src> <dst>     Copy file
  
  System:
    whoami              Print current user
    hostname [name]    Print/set hostname
    uname [-a]         Print system info
    date               Print date/time
    uptime             Show uptime
    df                 Show disk usage
    free               Show memory usage
    ps                 Show processes
    neofetch            System info with logo
  
  Network:
    ifconfig           Show network config
    ping <host>         Ping a host
  
  Utility:
    clear              Clear screen
    echo <text>        Print text
    help               Show this help
    exit               Exit terminal`;
      break;
      
    case 'exit':
    case 'logout':
      output = 'logout';
      type = 'logout';
      break;
      
    case 'reboot':
      output = 'Rebooting system... (simulation)';
      type = 'reboot';
      break;
      
    case 'shutdown':
    case 'poweroff':
      output = 'Shutting down... (simulation)';
      type = 'shutdown';
      break;
      
    case 'history':
      output = commandHistory.join('\n');
      break;
      
    case 'alias':
      if (!args[0]) {
        output = `alias ll='ls -la'
alias la='ls -a'
alias l='ls -CF'
alias cls='clear'`;
      } else {
        output = 'alias: not implemented';
      }
      break;
      
    case 'export':
      if (!args[0]) {
        output = `HOME=/home/vibecode
USER=vibecode
HOSTNAME=vibecode
SHELL=/bin/bash
PATH=/usr/local/bin:/usr/bin:/bin
TERM=xterm-256color
LANG=en_US.UTF-8
PWD=${currentDir}`;
      } else {
        output = 'export: not implemented';
      }
      break;
      
    case 'env':
      output = `HOME=/home/vibecode
USER=vibecode
HOSTNAME=vibecode
SHELL=/bin/bash
PATH=/usr/local/bin:/usr/bin:/bin
TERM=xterm-256color
LANG=en_US.UTF-8
PWD=${currentDir}`;
      break;
      
    case 'tree':
      output = 'tree: command not found. Use "ls" instead.';
      break;
      
    case 'head':
      if (!args[0]) output = 'head: missing file operand';
      else {
        const content = readFile(resolvePath(args[args.length - 1]));
        if (content === null) output = `head: ${args[1]}: No such file or directory`;
        else output = content.split('\n').slice(0, 10).join('\n');
      }
      break;
      
    case 'tail':
      if (!args[0]) output = 'tail: missing file operand';
      else {
        const content = readFile(resolvePath(args[args.length - 1]));
        if (content === null) output = `tail: ${args[1]}: No such file or directory`;
        else output = content.split('\n').slice(-10).join('\n');
      }
      break;
      
    case 'wc':
      if (!args[0]) output = 'wc: missing file operand';
      else {
        const content = readFile(resolvePath(args[args.length - 1]));
        if (content === null) output = `wc: ${args[1]}: No such file or directory`;
        else {
          const lines = content.split('\n').length;
          const words = content.split(/\s+/).length;
          const chars = content.length;
          if (args.includes('-l')) output = String(lines);
          else if (args.includes('-w')) output = String(words);
          else if (args.includes('-c')) output = String(chars);
          else output = `${lines} ${words} ${chars}`;
        }
      }
      break;
      
    case 'grep':
      if (args.length < 2) output = 'grep: missing pattern';
      else {
        const pattern = args[0];
        const filePath = resolvePath(args[1]);
        const content = readFile(filePath);
        if (content === null) output = `grep: ${args[1]}: No such file or directory`;
        else {
          const matches = content.split('\n').filter(line => 
            line.toLowerCase().includes(pattern.toLowerCase())
          );
          output = matches.join('\n');
        }
      }
      break;
      
    case 'sudo':
      output = 'vibecode is not in the sudoers file. Incident will be reported.';
      break;
      
    case 'apt':
      output = 'apt: package management not available in web mode.\nUse the Settings app to manage system.';
      break;
      
    case 'bash':
      output = 'bash: already running as web shell';
      break;
      
    case 'sh':
      output = 'sh: linked to bash';
      break;
      
    case 'vibe':
      output = 'Opening Vibe Coder app...';
      type = 'app';
      break;
      
    case 'npm':
      if (!args[0]) output = 'npm: missing command';
      else if (args[0] === 'start') {
        output = 'Web desktop already running!';
      } else {
        output = `npm: unknown command "${args[0]}"`;
      }
      break;
      
    case 'node':
      output = 'node: v20.0.0\nUse npm for packages.';
      break;
      
    case 'python3':
      output = 'python3: not installed. Use npm for web apps.';
      break;
      
    case 'git':
      output = `git: 'git' is not installed. Install with: apt install git`;
      break;
      
    default:
      output = `bash: ${command}: command not found`;
  }
  
  return { output, type };
}

// ===== SOCKET.IO =====
io.on('connection', (socket) => {
  console.log('Terminal connected:', socket.id);
  
  let sessionDir = currentDir;
  
  // Send welcome message
  socket.emit('output', `
                    ▄█████████████▄▄
                   ▐███▀▀▀▀▀▀▀▀▀▀███▌
                  ▐██▌               ▐██▌
                  ▐██▌ ████████████ ▐██▌
                  ▐██▌ ██ ▄▄▄▄▄ ██ ▐██▌
                  ▐██▌ ██▀▀▀▀▀▀▀█▌ ▐██▌
                  ▐██▌ ████████████  ▐██▌
                   ▀█████████████████▀
                   
       VibeCode OS Terminal
       Type "help" for available commands.
       
`);
  socket.emit('prompt', sessionDir.replace('/home/vibecode', '~'));
  
  // Handle command input
  socket.on('input', (data) => {
    if (!data || !data.trim()) {
      socket.emit('prompt', sessionDir.replace('/home/vibecode', '~'));
      return;
    }
    
    const result = execute(data);
    
    if (result.type === 'clear') {
      socket.emit('clear');
    } else if (result.type === 'reboot') {
      socket.emit('output', result.output + '\n\nRebooting...\n');
      setTimeout(() => {
        socket.emit('reboot');
      }, 1000);
      return;
    } else if (result.type === 'shutdown') {
      socket.emit('output', result.output + '\n\nSystem halted.\nRefresh to restart.');
      return;
    } else if (result.type === 'logout') {
      socket.emit('output', 'logout\n');
      socket.disconnect();
      return;
    }
    
    if (result.output) {
      socket.emit('output', result.output + '\n');
    }
    socket.emit('prompt', currentDir.replace('/home/vibecode', '~'));
  });
  
  socket.on('history', (direction) => {
    if (direction === 'up' && historyIndex > 0) {
      historyIndex--;
      socket.emit('history-value', commandHistory[historyIndex]);
    } else if (direction === 'down' && historyIndex < commandHistory.length - 1) {
      historyIndex++;
      socket.emit('history-value', commandHistory[historyIndex]);
    }
  });
  
  socket.on('disconnect', () => {
    console.log('Terminal disconnected:', socket.id);
  });
});

// ===== API =====
app.get('/api/system', (req, res) => {
  res.json({
    hostname: envVars.HOSTNAME,
    uptime: 0,
    cpu: 'Web Virtual (32) @ 5.8GHz',
    kernel: '6.8.0-vibecode',
    memory: { total: 32768, used: 16384, free: 16384 },
    currentDir
  });
});

app.get('/api/files', (req, res) => {
  const dir = req.query.path || currentDir;
  const items = listDir(dir);
  res.json(items);
});

app.post('/api/files', express.json(), (req, res) => {
  const { path, content, isDir } = req.body;
  if (isDir) {
    res.json({ success: mkDir(path) });
  } else {
    res.json({ success: writeFile(path, content || '') });
  }
});

app.delete('/api/files', express.json(), (req, res) => {
  const { path } = req.body;
  res.json({ success: deleteNode(path) });
});

app.post('/api/terminal', express.json(), (req, res) => {
  const { command } = req.body;
  const result = execute(command);
  res.json(result);
});

app.get('/api/config', (req, res) => {
  res.json({
    hostname: envVars.HOSTNAME,
    theme: localStorage.getItem('vibecode-theme') || 'dark',
    wallpaper: localStorage.getItem('vibecode-wallpaper') || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  });
});

app.post('/api/config', express.json(), (req, res) => {
  const { hostname, theme, wallpaper } = req.body;
  if (hostname) {
    writeFile('/etc/hostname', hostname);
    envVars.HOSTNAME = hostname;
  }
  if (theme) localStorage.setItem('vibecode-theme', theme);
  if (wallpaper) localStorage.setItem('vibecode-wallpaper', wallpaper);
  res.json({ success: true });
});

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`VibeCode OS Web Desktop running on http://localhost:${PORT}`);
  console.log(`Terminal: ws://localhost:${PORT}`);
  
  // Initialize filesystem if not exists
  if (typeof window === 'undefined') {
    // Server-side init would go here
  }
});