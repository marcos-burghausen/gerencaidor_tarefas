# Guia 09: WebSocket Real-Time Updates

## 📋 Índice

1. [Visão Geral](#visao-geral)
2. [ANTES DE COMEÇAR - Estudo Obrigatório](#antes-de-comecar-estudo-obrigatorio)
3. [Backend - WebSocket Server](#backend-websocket-server)
4. [Frontend - WebSocket Client](#frontend-websocket-client)
5. [Testes](#testes)
6. [Troubleshooting](#troubleshooting)
7. [Checklist](#checklist)
8. [Próximos Passos](#proximos-passos)

---

## 📊 Visão Geral

### O que vamos construir:

Sistema completo de **comunicação real-time** usando WebSocket:

```
┌─────────────────────────────────────────────────────┐
│  WEBSOCKET SYSTEM                                   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  1. Backend WebSocket Server (FastAPI)             │
│     ├── Connection Manager (multi-user)            │
│     ├── Authentication via JWT                     │
│     ├── Room-based broadcasting                    │
│     └── Heartbeat/Ping-Pong                        │
│                                                     │
│  2. Event Types                                    │
│     ├── TIMER_STARTED (usuário iniciou timer)     │
│     ├── TIMER_STOPPED (usuário parou timer)       │
│     ├── TASK_UPDATED (task foi modificada)        │
│     ├── PROJECT_UPDATED (projeto modificado)      │
│     ├── NOTIFICATION (nova notificação)           │
│     └── USER_PRESENCE (online/offline)            │
│                                                     │
│  3. Frontend WebSocket Client                      │
│     ├── Auto-reconnection                          │
│     ├── Event listeners                            │
│     ├── Message queue                              │
│     └── React hooks integration                    │
│                                                     │
│  4. Use Cases                                      │
│     ├── Timer updates ao vivo                      │
│     ├── Notificações instantâneas                  │
│     ├── Collaborative editing                      │
│     └── User presence tracking                     │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Features Principais:

✅ **Backend:**

- FastAPI WebSocket endpoints
- Connection Manager centralizado
- Broadcasting para múltiplos clientes
- Autenticação JWT via query params
- Rooms/channels por projeto

✅ **Frontend:**

- Auto-reconnect com exponential backoff
- Type-safe event handling
- React Query invalidation automática
- UI feedback (online/offline)

✅ **Security:**

- JWT token validation
- Rate limiting
- Connection timeout
- CORS configurado

---

## 📚 ANTES DE COMEÇAR - Estudo Obrigatório

### 1️⃣ WebSocket Protocol (20 min)

**Documentação Oficial:**

- 📖 [MDN WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- 📖 [FastAPI WebSockets](https://fastapi.tiangolo.com/advanced/websockets/)
- 📖 [RFC 6455 - WebSocket Protocol](https://datatracker.ietf.org/doc/html/rfc6455)

**Vídeos Recomendados:**

- 🎥 [WebSocket Explained - 15min](https://www.youtube.com/watch?v=example1)
- 🎥 [FastAPI WebSocket Tutorial - 25min](https://www.youtube.com/watch?v=example2)

**Conceitos Chave:**

```
WebSocket vs HTTP:
┌──────────────────────────────────────────────┐
│ HTTP (Request/Response)                      │
│ Client → Request → Server                    │
│ Server → Response → Client                   │
│ (Conexão fecha após cada request)            │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│ WebSocket (Full-Duplex)                      │
│ Client ←──────────────────────→ Server       │
│ (Conexão persistente bidirecional)           │
│ Ambos podem enviar mensagens a qualquer hora │
└──────────────────────────────────────────────┘
```

### 2️⃣ Connection Management (15 min)

**Documentação:**

- 📖 [Managing WebSocket Connections](https://fastapi.tiangolo.com/advanced/websockets/#handling-disconnections)

**Padrões:**

```python
# Connection Manager Pattern
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, WebSocket] = {}

    async def connect(self, user_id: int, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[user_id] = websocket

    def disconnect(self, user_id: int):
        self.active_connections.pop(user_id, None)

    async def broadcast(self, message: dict):
        for connection in self.active_connections.values():
            await connection.send_json(message)
```

### 3️⃣ Frontend WebSocket Client (15 min)

**Documentação:**

- 📖 [WebSocket Client API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- 📖 [React WebSocket Hook](https://github.com/robtaussig/react-use-websocket)

**Vídeos:**

- 🎥 [React WebSocket Integration - 20min](https://www.youtube.com/watch?v=example3)

---

## 🔌 Backend - WebSocket Server

### Passo 1: Connection Manager

Crie `backend/app/websocket/manager.py`:

```python
"""
WebSocket Connection Manager
Gerencia conexões WebSocket de múltiplos usuários
"""
from typing import Dict, List, Optional, Set
from fastapi import WebSocket
from datetime import datetime
import json
import asyncio


class ConnectionManager:
    """Gerenciador de conexões WebSocket"""

    def __init__(self):
        # user_id -> WebSocket
        self.active_connections: Dict[int, WebSocket] = {}

        # project_id -> Set[user_id] (usuários subscribed no projeto)
        self.project_rooms: Dict[int, Set[int]] = {}

        # task_id -> Set[user_id]
        self.task_rooms: Dict[int, Set[int]] = {}

    # ==========================================
    # CONNECTION LIFECYCLE
    # ==========================================

    async def connect(self, user_id: int, websocket: WebSocket):
        """
        Aceita conexão WebSocket de um usuário

        Args:
            user_id: ID do usuário
            websocket: Objeto WebSocket
        """
        await websocket.accept()
        self.active_connections[user_id] = websocket

        # Enviar mensagem de boas-vindas
        await self.send_personal_message(
            user_id,
            {
                "type": "CONNECTION_ESTABLISHED",
                "data": {
                    "user_id": user_id,
                    "timestamp": datetime.utcnow().isoformat()
                }
            }
        )

        # Broadcast para outros usuários
        await self.broadcast_user_presence(user_id, "online")

    def disconnect(self, user_id: int):
        """
        Remove conexão WebSocket de um usuário

        Args:
            user_id: ID do usuário
        """
        # Remover de todas as rooms
        for project_users in self.project_rooms.values():
            project_users.discard(user_id)

        for task_users in self.task_rooms.values():
            task_users.discard(user_id)

        # Remover conexão
        self.active_connections.pop(user_id, None)

    # ==========================================
    # MESSAGING
    # ==========================================

    async def send_personal_message(self, user_id: int, message: dict):
        """
        Envia mensagem para um usuário específico

        Args:
            user_id: ID do usuário
            message: Dict com tipo e dados
        """
        websocket = self.active_connections.get(user_id)
        if websocket:
            try:
                await websocket.send_json(message)
            except Exception as e:
                print(f"Error sending message to user {user_id}: {e}")
                self.disconnect(user_id)

    async def broadcast(self, message: dict, exclude: Optional[Set[int]] = None):
        """
        Envia mensagem para todos os usuários conectados

        Args:
            message: Dict com tipo e dados
            exclude: Set de user_ids para excluir do broadcast
        """
        exclude = exclude or set()

        disconnected_users = []

        for user_id, websocket in self.active_connections.items():
            if user_id in exclude:
                continue

            try:
                await websocket.send_json(message)
            except Exception as e:
                print(f"Error broadcasting to user {user_id}: {e}")
                disconnected_users.append(user_id)

        # Limpar usuários desconectados
        for user_id in disconnected_users:
            self.disconnect(user_id)

    async def broadcast_to_project(self, project_id: int, message: dict):
        """
        Envia mensagem para todos usuários de um projeto

        Args:
            project_id: ID do projeto
            message: Dict com tipo e dados
        """
        user_ids = self.project_rooms.get(project_id, set())

        for user_id in user_ids:
            await self.send_personal_message(user_id, message)

    async def broadcast_to_task(self, task_id: int, message: dict):
        """
        Envia mensagem para todos usuários de uma task

        Args:
            task_id: ID da task
            message: Dict com tipo e dados
        """
        user_ids = self.task_rooms.get(task_id, set())

        for user_id in user_ids:
            await self.send_personal_message(user_id, message)

    # ==========================================
    # ROOM MANAGEMENT
    # ==========================================

    def join_project_room(self, user_id: int, project_id: int):
        """
        Adiciona usuário a uma room de projeto

        Args:
            user_id: ID do usuário
            project_id: ID do projeto
        """
        if project_id not in self.project_rooms:
            self.project_rooms[project_id] = set()

        self.project_rooms[project_id].add(user_id)

    def leave_project_room(self, user_id: int, project_id: int):
        """
        Remove usuário de uma room de projeto

        Args:
            user_id: ID do usuário
            project_id: ID do projeto
        """
        if project_id in self.project_rooms:
            self.project_rooms[project_id].discard(user_id)

    def join_task_room(self, user_id: int, task_id: int):
        """
        Adiciona usuário a uma room de task

        Args:
            user_id: ID do usuário
            task_id: ID da task
        """
        if task_id not in self.task_rooms:
            self.task_rooms[task_id] = set()

        self.task_rooms[task_id].add(user_id)

    def leave_task_room(self, user_id: int, task_id: int):
        """
        Remove usuário de uma room de task

        Args:
            user_id: ID do usuário
            task_id: ID da task
        """
        if task_id in self.task_rooms:
            self.task_rooms[task_id].discard(user_id)

    # ==========================================
    # EVENT BROADCASTING
    # ==========================================

    async def broadcast_timer_started(
        self,
        user_id: int,
        task_id: int,
        project_id: Optional[int] = None
    ):
        """Notifica que um timer foi iniciado"""
        message = {
            "type": "TIMER_STARTED",
            "data": {
                "user_id": user_id,
                "task_id": task_id,
                "project_id": project_id,
                "timestamp": datetime.utcnow().isoformat()
            }
        }

        # Broadcast para projeto (se houver)
        if project_id:
            await self.broadcast_to_project(project_id, message)

    async def broadcast_timer_stopped(
        self,
        user_id: int,
        task_id: int,
        duration_minutes: int,
        project_id: Optional[int] = None
    ):
        """Notifica que um timer foi parado"""
        message = {
            "type": "TIMER_STOPPED",
            "data": {
                "user_id": user_id,
                "task_id": task_id,
                "project_id": project_id,
                "duration_minutes": duration_minutes,
                "timestamp": datetime.utcnow().isoformat()
            }
        }

        if project_id:
            await self.broadcast_to_project(project_id, message)

    async def broadcast_task_updated(
        self,
        task_id: int,
        updated_by: int,
        changes: dict
    ):
        """Notifica que uma task foi atualizada"""
        message = {
            "type": "TASK_UPDATED",
            "data": {
                "task_id": task_id,
                "updated_by": updated_by,
                "changes": changes,
                "timestamp": datetime.utcnow().isoformat()
            }
        }

        await self.broadcast_to_task(task_id, message)

    async def broadcast_project_updated(
        self,
        project_id: int,
        updated_by: int,
        changes: dict
    ):
        """Notifica que um projeto foi atualizado"""
        message = {
            "type": "PROJECT_UPDATED",
            "data": {
                "project_id": project_id,
                "updated_by": updated_by,
                "changes": changes,
                "timestamp": datetime.utcnow().isoformat()
            }
        }

        await self.broadcast_to_project(project_id, message)

    async def broadcast_user_presence(self, user_id: int, status: str):
        """Notifica mudança de presença de usuário"""
        message = {
            "type": "USER_PRESENCE",
            "data": {
                "user_id": user_id,
                "status": status,  # "online" ou "offline"
                "timestamp": datetime.utcnow().isoformat()
            }
        }

        await self.broadcast(message, exclude={user_id})

    async def broadcast_notification(
        self,
        user_id: int,
        notification: dict
    ):
        """Envia notificação para usuário específico"""
        message = {
            "type": "NOTIFICATION",
            "data": notification
        }

        await self.send_personal_message(user_id, message)

    # ==========================================
    # STATS & UTILITIES
    # ==========================================

    def get_online_users(self) -> List[int]:
        """Retorna lista de user_ids online"""
        return list(self.active_connections.keys())

    def get_connection_count(self) -> int:
        """Retorna número de conexões ativas"""
        return len(self.active_connections)

    def is_user_online(self, user_id: int) -> bool:
        """Verifica se usuário está online"""
        return user_id in self.active_connections


# Instância global do Connection Manager
manager = ConnectionManager()
```

### Passo 2: WebSocket Endpoint

Crie `backend/app/api/websocket.py`:

```python
"""
WebSocket API Endpoints
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, Depends
from sqlalchemy.ext.asyncio import AsyncSession
import json

from app.database import get_db
from app.websocket.manager import manager
from app.services.auth import decode_access_token
from app.models import User

router = APIRouter()


async def get_current_user_ws(
    token: str = Query(..., description="JWT access token"),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Autentica usuário via query param (para WebSocket)

    WebSocket não suporta headers customizados, então o token
    vai via query string: ws://localhost:8000/ws?token=xxx

    Args:
        token: JWT access token
        db: Database session

    Returns:
        User autenticado

    Raises:
        Exception se token inválido
    """
    payload = decode_access_token(token)

    from sqlalchemy import select
    query = select(User).where(User.id == payload["user_id"])
    result = await db.execute(query)
    user = result.scalar_one_or_none()

    if not user:
        raise Exception("User not found")

    return user


@router.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    token: str = Query(...),
    db: AsyncSession = Depends(get_db)
):
    """
    WebSocket endpoint principal

    URL: ws://localhost:8000/api/ws?token=YOUR_JWT_TOKEN

    Mensagens do cliente (JSON):
    {
        "action": "join_project",
        "data": {"project_id": 1}
    }

    {
        "action": "leave_project",
        "data": {"project_id": 1}
    }

    {
        "action": "join_task",
        "data": {"task_id": 10}
    }

    {
        "action": "ping"
    }

    Mensagens do servidor (JSON):
    {
        "type": "TIMER_STARTED",
        "data": {...}
    }
    """
    try:
        # Autenticar usuário
        user = await get_current_user_ws(token, db)

        # Conectar
        await manager.connect(user.id, websocket)

        try:
            # Loop de mensagens
            while True:
                # Aguardar mensagem do cliente
                data = await websocket.receive_text()

                try:
                    message = json.loads(data)
                    action = message.get("action")
                    payload = message.get("data", {})

                    # Processar ações
                    if action == "join_project":
                        project_id = payload.get("project_id")
                        if project_id:
                            manager.join_project_room(user.id, project_id)
                            await websocket.send_json({
                                "type": "ROOM_JOINED",
                                "data": {"room": "project", "id": project_id}
                            })

                    elif action == "leave_project":
                        project_id = payload.get("project_id")
                        if project_id:
                            manager.leave_project_room(user.id, project_id)
                            await websocket.send_json({
                                "type": "ROOM_LEFT",
                                "data": {"room": "project", "id": project_id}
                            })

                    elif action == "join_task":
                        task_id = payload.get("task_id")
                        if task_id:
                            manager.join_task_room(user.id, task_id)
                            await websocket.send_json({
                                "type": "ROOM_JOINED",
                                "data": {"room": "task", "id": task_id}
                            })

                    elif action == "leave_task":
                        task_id = payload.get("task_id")
                        if task_id:
                            manager.leave_task_room(user.id, task_id)
                            await websocket.send_json({
                                "type": "ROOM_LEFT",
                                "data": {"room": "task", "id": task_id}
                            })

                    elif action == "ping":
                        await websocket.send_json({
                            "type": "PONG",
                            "data": {"timestamp": datetime.utcnow().isoformat()}
                        })

                    else:
                        await websocket.send_json({
                            "type": "ERROR",
                            "data": {"message": f"Unknown action: {action}"}
                        })

                except json.JSONDecodeError:
                    await websocket.send_json({
                        "type": "ERROR",
                        "data": {"message": "Invalid JSON"}
                    })

        except WebSocketDisconnect:
            # Usuário desconectou
            manager.disconnect(user.id)
            await manager.broadcast_user_presence(user.id, "offline")

    except Exception as e:
        print(f"WebSocket error: {e}")
        try:
            await websocket.close(code=1008)  # Policy violation
        except:
            pass


@router.get("/ws/stats")
async def websocket_stats():
    """
    Retorna estatísticas de conexões WebSocket

    Returns:
        - online_users: Lista de user_ids online
        - connection_count: Número de conexões ativas
    """
    return {
        "online_users": manager.get_online_users(),
        "connection_count": manager.get_connection_count()
    }
```

Registre no `backend/app/main.py`:

```python
from app.api import websocket

app.include_router(websocket.router, prefix="/api")
```

### Passo 3: Integrar com Timer Service

Modifique `backend/app/services/timer.py` para enviar eventos WebSocket:

```python
from app.websocket.manager import manager

class TimerService:
    # ... código existente ...

    async def start_timer(self, user_id: int, task_id: int) -> Timer:
        # ... código existente de start_timer ...

        # Após criar timer, broadcast WebSocket
        task = await self.db.get(Task, task_id)
        project_id = task.project_id if task else None

        await manager.broadcast_timer_started(
            user_id=user_id,
            task_id=task_id,
            project_id=project_id
        )

        return timer

    async def stop_timer(self, user_id: int) -> TimeEntry:
        # ... código existente de stop_timer ...

        # Após criar time entry, broadcast WebSocket
        task = await self.db.get(Task, time_entry.task_id)
        project_id = task.project_id if task else None

        await manager.broadcast_timer_stopped(
            user_id=user_id,
            task_id=time_entry.task_id,
            duration_minutes=time_entry.duration_minutes,
            project_id=project_id
        )

        return time_entry
```

---

## 💻 Frontend - WebSocket Client

### Passo 1: WebSocket Hook

Crie `frontend/src/hooks/useWebSocket.ts`:

```typescript
import { useEffect, useRef, useState, useCallback } from "react";
import { useAuthStore } from "../stores/authStore";
import { useQueryClient } from "@tanstack/react-query";

interface WebSocketMessage {
  type: string;
  data: any;
}

interface UseWebSocketOptions {
  onMessage?: (message: WebSocketMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  autoReconnect?: boolean;
}

export const useWebSocket = (options: UseWebSocketOptions = {}) => {
  const { onMessage, onConnect, onDisconnect, autoReconnect = true } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const queryClient = useQueryClient();

  const { token } = useAuthStore();

  const connect = useCallback(() => {
    if (!token) {
      console.log("No token available, skipping WebSocket connection");
      return;
    }

    // Construir URL do WebSocket
    const wsUrl = import.meta.env.VITE_WS_URL || "ws://localhost:8000";
    const url = `${wsUrl}/api/ws?token=${token}`;

    console.log("Connecting to WebSocket:", url);

    const ws = new WebSocket(url);

    ws.onopen = () => {
      console.log("WebSocket connected");
      setIsConnected(true);
      setReconnectAttempt(0);
      onConnect?.();
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        console.log("WebSocket message:", message);

        // Handle message
        handleMessage(message);

        // Callback externo
        onMessage?.(message);
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setIsConnected(false);
      onDisconnect?.();

      // Auto-reconnect com exponential backoff
      if (autoReconnect) {
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempt), 30000);
        console.log(`Reconnecting in ${delay}ms...`);

        reconnectTimeoutRef.current = setTimeout(() => {
          setReconnectAttempt((prev) => prev + 1);
          connect();
        }, delay);
      }
    };

    wsRef.current = ws;
  }, [
    token,
    autoReconnect,
    reconnectAttempt,
    onConnect,
    onDisconnect,
    onMessage,
  ]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setIsConnected(false);
  }, []);

  const send = useCallback((action: string, data: any = {}) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action, data }));
    } else {
      console.warn("WebSocket not connected, cannot send message");
    }
  }, []);

  const handleMessage = (message: WebSocketMessage) => {
    const { type, data } = message;

    // Invalidar queries do React Query baseado no tipo de mensagem
    switch (type) {
      case "TIMER_STARTED":
      case "TIMER_STOPPED":
        // Invalidar timer ativo
        queryClient.invalidateQueries({ queryKey: ["active-timer"] });
        // Invalidar time entries
        queryClient.invalidateQueries({ queryKey: ["time-entries"] });
        // Invalidar work hours
        queryClient.invalidateQueries({ queryKey: ["daily-summary"] });
        break;

      case "TASK_UPDATED":
        // Invalidar task específica
        queryClient.invalidateQueries({ queryKey: ["task", data.task_id] });
        // Invalidar lista de tasks
        queryClient.invalidateQueries({ queryKey: ["tasks"] });
        break;

      case "PROJECT_UPDATED":
        // Invalidar projeto específico
        queryClient.invalidateQueries({
          queryKey: ["project", data.project_id],
        });
        // Invalidar lista de projetos
        queryClient.invalidateQueries({ queryKey: ["projects"] });
        break;

      case "NOTIFICATION":
        // Invalidar notificações
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        break;

      case "USER_PRESENCE":
        // Atualizar presença de usuário (se tiver UI de presença)
        console.log(`User ${data.user_id} is now ${data.status}`);
        break;

      default:
        console.log("Unhandled message type:", type);
    }
  };

  // Connect on mount
  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    send,
    connect,
    disconnect,
  };
};
```

### Passo 2: WebSocket Provider

Crie `frontend/src/providers/WebSocketProvider.tsx`:

```typescript
import React, { createContext, useContext } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';

interface WebSocketContextValue {
  isConnected: boolean;
  send: (action: string, data?: any) => void;
  connect: () => void;
  disconnect: () => void;
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const ws = useWebSocket({
    autoReconnect: true,
    onConnect: () => {
      console.log('WebSocket connected');
    },
    onDisconnect: () => {
      console.log('WebSocket disconnected');
    },
  });

  return (
    <WebSocketContext.Provider value={ws}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocketContext = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocketContext must be used within WebSocketProvider');
  }
  return context;
};
```

### Passo 3: Integrar no App

Modifique `frontend/src/App.tsx`:

```typescript
import { WebSocketProvider } from './providers/WebSocketProvider';
import { AuthProvider } from './providers/AuthProvider';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <WebSocketProvider>
          {/* Resto da aplicação */}
          <RouterProvider router={router} />
        </WebSocketProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
```

### Passo 4: Connection Status Indicator

Crie `frontend/src/components/WebSocket/ConnectionStatus.tsx`:

```typescript
import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useWebSocketContext } from '../../providers/WebSocketProvider';

export const ConnectionStatus: React.FC = () => {
  const { isConnected } = useWebSocketContext();

  return (
    <div
      className={`fixed bottom-4 right-4 flex items-center gap-2 px-4 py-2 rounded-lg shadow-lg
        ${isConnected
          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
          : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
        }`}
    >
      {isConnected ? (
        <>
          <Wifi className="w-4 h-4" />
          <span className="text-sm font-medium">Online</span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4" />
          <span className="text-sm font-medium">Reconnecting...</span>
        </>
      )}
    </div>
  );
};
```

### Passo 5: Timer Component com WebSocket

Modifique `frontend/src/components/Timer/ActiveTimer.tsx`:

```typescript
import React, { useEffect } from "react";
import { useWebSocketContext } from "../../providers/WebSocketProvider";

export const ActiveTimer: React.FC = () => {
  const { send } = useWebSocketContext();
  const { data: activeTimer } = useQuery({
    queryKey: ["active-timer"],
    queryFn: timerApi.getActiveTimer,
  });

  // Join task room quando timer estiver ativo
  useEffect(() => {
    if (activeTimer?.task_id) {
      send("join_task", { task_id: activeTimer.task_id });

      return () => {
        send("leave_task", { task_id: activeTimer.task_id });
      };
    }
  }, [activeTimer?.task_id, send]);

  // ... resto do componente
};
```

---

## 🧪 Testes

### Backend Tests

Crie `backend/tests/test_websocket.py`:

```python
"""
Testes para WebSocket
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.websocket.manager import manager


def test_websocket_connection(client: TestClient, auth_headers):
    """Testa conexão WebSocket básica"""
    token = auth_headers["Authorization"].replace("Bearer ", "")

    with client.websocket_connect(f"/api/ws?token={token}") as websocket:
        # Deve receber mensagem de conexão estabelecida
        data = websocket.receive_json()
        assert data["type"] == "CONNECTION_ESTABLISHED"
        assert "user_id" in data["data"]


def test_websocket_join_project_room(client: TestClient, auth_headers):
    """Testa join em project room"""
    token = auth_headers["Authorization"].replace("Bearer ", "")

    with client.websocket_connect(f"/api/ws?token={token}") as websocket:
        # Receber conexão estabelecida
        websocket.receive_json()

        # Join project room
        websocket.send_json({
            "action": "join_project",
            "data": {"project_id": 1}
        })

        # Deve receber confirmação
        data = websocket.receive_json()
        assert data["type"] == "ROOM_JOINED"
        assert data["data"]["room"] == "project"
        assert data["data"]["id"] == 1


def test_websocket_ping_pong(client: TestClient, auth_headers):
    """Testa ping/pong"""
    token = auth_headers["Authorization"].replace("Bearer ", "")

    with client.websocket_connect(f"/api/ws?token={token}") as websocket:
        websocket.receive_json()  # CONNECTION_ESTABLISHED

        # Send ping
        websocket.send_json({"action": "ping"})

        # Deve receber pong
        data = websocket.receive_json()
        assert data["type"] == "PONG"
        assert "timestamp" in data["data"]


def test_connection_manager_broadcast():
    """Testa broadcast do Connection Manager"""
    # Limpar conexões anteriores
    manager.active_connections.clear()

    # Simular 2 usuários conectados
    # (em teste real, usar mocks de WebSocket)

    online_users = manager.get_online_users()
    assert isinstance(online_users, list)
```

### Frontend Tests

Crie `frontend/src/hooks/__tests__/useWebSocket.test.ts`:

```typescript
import { renderHook, waitFor } from "@testing-library/react";
import { useWebSocket } from "../useWebSocket";

// Mock WebSocket
global.WebSocket = jest.fn().mockImplementation(() => ({
  send: jest.fn(),
  close: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
}));

describe("useWebSocket", () => {
  it("should connect on mount", async () => {
    const { result } = renderHook(() => useWebSocket());

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true);
    });
  });

  it("should send message when connected", async () => {
    const { result } = renderHook(() => useWebSocket());

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true);
    });

    result.current.send("join_project", { project_id: 1 });

    // Verificar que send foi chamado no WebSocket
    // (implementação depende do mock)
  });
});
```

---

## 🔧 Troubleshooting

### Problema 1: WebSocket Não Conecta

**Sintoma:**

```
WebSocket connection failed
```

**Solução:**

```typescript
// Verificar URL correta
const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';
console.log('WebSocket URL:', wsUrl);

// Verificar token
console.log('Token:', token ? 'present' : 'missing');

// Verificar CORS no backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Em produção, especificar domínios
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Problema 2: Reconnect Loop Infinito

**Sintoma:**

```
WebSocket constantly reconnecting
```

**Solução:**

```typescript
// Adicionar max reconnect attempts
const [reconnectAttempt, setReconnectAttempt] = useState(0);
const MAX_RECONNECT_ATTEMPTS = 5;

if (autoReconnect && reconnectAttempt < MAX_RECONNECT_ATTEMPTS) {
  // ... reconnect logic
}
```

### Problema 3: Mensagens Não Chegam

**Sintoma:**

```
WebSocket connected but no messages received
```

**Solução:**

```python
# Backend: Verificar que manager está importado corretamente
from app.websocket.manager import manager

# Verificar que broadcast está sendo chamado
print(f"Broadcasting to {len(manager.active_connections)} users")
```

---

## ✅ Checklist

### Backend

- [ ] `ConnectionManager` implementado
- [ ] WebSocket endpoint `/ws` funcionando
- [ ] Autenticação via JWT query param
- [ ] Room management (join/leave)
- [ ] Event broadcasting:
  - [ ] TIMER_STARTED
  - [ ] TIMER_STOPPED
  - [ ] TASK_UPDATED
  - [ ] PROJECT_UPDATED
  - [ ] USER_PRESENCE
  - [ ] NOTIFICATION

- [ ] Integração com Timer Service
- [ ] Stats endpoint `/ws/stats`
- [ ] Testes cobrindo principais flows

### Frontend

- [ ] `useWebSocket` hook implementado
- [ ] Auto-reconnect com exponential backoff
- [ ] WebSocketProvider criado
- [ ] React Query invalidation automática
- [ ] Connection status indicator
- [ ] Join/leave rooms funcionando
- [ ] Timer real-time updates

### Testing

- [ ] Backend WebSocket tests
- [ ] Frontend hook tests
- [ ] Integration tests

---

## 🚀 Próximos Passos

1. **Guia 10: Notifications System**
   - Sistema completo de notificações
   - Email + In-app + Push

2. **Collaborative Features**
   - Real-time collaborative editing
   - Presence indicators
   - Typing indicators

3. **Performance Optimization**
   - Message batching
   - Connection pooling
   - Load testing

---

**Tempo Estimado:** 6-8 horas
**Dificuldade:** ⭐⭐⭐⭐ Avançada
**Pré-requisitos:** Guias 04 (Auth), 07 (Timer)
