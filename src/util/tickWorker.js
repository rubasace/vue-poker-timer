// Browsers slow down the timers of a hidden page to as much as one per minute, but not a worker's
setInterval(() => postMessage(null), 100)
