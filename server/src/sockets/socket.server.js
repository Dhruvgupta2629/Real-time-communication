import { Server } from 'socket.io'
import { verifyToken } from '../utils/jwt.js';

export default function initSocketServer(httpServer) {
     const io = new Server(httpServer)
     io.use((socket, next) => {
          const authorization = socket.handshake.headers?.authorization;
          const headerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
          const token = socket.handshake.auth?.token ?? headerToken;
          if (!token) {
               return next(new Error("Authentication error"))
          }
          try {
               const decoded = verifyToken(token, "access")
               socket.user=decoded;
               next()
          } catch (error) {
               return next(new Error("Authentication error"));
          }
     })

     io.on('connection', (socket) => {
          console.log("A user connected", socket.id)
          socket.on("message",(msg)=>{
               console.log(msg)
               socket.broadcast.emit("message", msg)
          })
     })
}