const fs = require('fs');
const path = require('path');

function findPidByPort(port) {
  const portHex = port.toString(16).toUpperCase().padStart(4, '0');
  let targetInode = null;

  const filesToCheck = ['/proc/net/tcp', '/proc/net/tcp6'];
  for (const filePath of filesToCheck) {
    if (!fs.existsSync(filePath)) continue;
    
    const tcpFile = fs.readFileSync(filePath, 'utf8');
    const lines = tcpFile.split('\n');
    
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length < 10) continue;
      const localAddress = parts[1];
      if (localAddress && localAddress.endsWith(':' + portHex)) {
        targetInode = parts[9]; // Inode column
        console.log(`Found socket inode ${targetInode} in ${filePath}`);
        break;
      }
    }
    if (targetInode) break;
  }

  if (!targetInode) {
    console.log(`No socket listening on port ${port} found in /proc/net/tcp or /proc/net/tcp6`);
    return null;
  }

  const pids = fs.readdirSync('/proc').filter(file => /^\d+$/.test(file));
  for (const pid of pids) {
    const fdPath = path.join('/proc', pid, 'fd');
    try {
      if (!fs.existsSync(fdPath)) continue;
      const fds = fs.readdirSync(fdPath);
      for (const fd of fds) {
        try {
          const link = fs.readlinkSync(path.join(fdPath, fd));
          if (link === `socket:[${targetInode}]`) {
            return parseInt(pid, 10);
          }
        } catch (e) {
          // ignore permission errors on fd links
        }
      }
    } catch (e) {
      // ignore permission errors on process dirs
    }
  }
  return null;
}

const targetPort = 5000;
const pid = findPidByPort(targetPort);
if (pid) {
  console.log(`Found process ${pid} listening on port ${targetPort}. Sending SIGTERM...`);
  try {
    process.kill(pid, 'SIGTERM');
    console.log(`Successfully sent SIGTERM to PID ${pid}`);
  } catch (err) {
    console.error(`Failed to kill process ${pid}:`, err.message);
  }
} else {
  console.log(`Could not find any process listening on port ${targetPort}`);
}
