// Simple Bully Algorithm simulation (beginner-friendly)
// We simulate servers by numeric IDs. Highest ID becomes leader.

let activeServers = [1, 2, 3, 4];

// Return current leader (highest active ID)
function getLeader() {
  return Math.max(...activeServers);
}

// Start an election when a server fails. Removes the failed server
// from the active list and elects the highest remaining ID as leader.
function startElection(failedServerId) {
  console.log(`Detected failure of server ${failedServerId}.`);
  activeServers = activeServers.filter(id => id !== failedServerId);
  const newLeader = getLeader();
  console.log(`Active servers: [${activeServers.join(', ')}]`);
  console.log(`New leader elected: ${newLeader}`);
  return newLeader;
}

module.exports = { getLeader, startElection };
