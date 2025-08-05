import { io } from 'socket.io-client';

const socket = io('http://10.10.2.10:8080', {
  transports: ['websocket'],
  autoConnect: true,
  auth: {
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Ijk4NTdmNmU3YzQ3Njg3NWZlYTUyMDM5NGU3ZGIwNmJmIiwidXNlck5hbWUiOiJSYW1hbjY1NDMiLCJyb2xlIjoiRFJJVkVSIiwicm91dGVJZCI6MSwiaWF0IjoxNzU0MTk1NDg0LCJleHAiOjE3NTQ4MDAyODR9.GfvXJSYR2U2pC_7RcNFUBhdfZjLeeinmWvpNk4uZzsg"
  }
});

export default socket; 