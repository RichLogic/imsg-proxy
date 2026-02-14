"""FastAPI 主应用"""
import json
import logging
import asyncio
import queue as queue_module
from typing import List, Dict
from pathlib import Path
from queue import Queue
import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

from imessage_service import IMessageService, sanitize_message_text


def _patch_imessage_monitor_logging():
    """简化 imessage_monitor 的实时事件日志，避免刷屏"""
    try:
        from imessage_monitor.watchdog import QueueBasedRealtimeStrategy

        async def _quiet_queue_processor(self):
            print("🔄 实时监控已启动")
            while self._is_running:
                try:
                    event_data = self.message_queue.get_nowait()
                    self._queue_events_processed += 1
                    if self._callback:
                        try:
                            await self._callback()
                        except Exception as e:
                            print(f"❌ 实时回调错误: {e}")
                    self.message_queue.task_done()
                except queue_module.Empty:
                    await asyncio.sleep(0.1)
                except Exception as e:
                    print(f"❌ 队列处理错误: {e}")
                    await asyncio.sleep(0.1)

        QueueBasedRealtimeStrategy._queue_processor = _quiet_queue_processor
    except ImportError:
        pass


_patch_imessage_monitor_logging()

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# 初始化 iMessage 服务
imessage_service = IMessageService()

# Lifespan 事件处理
@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    # 启动时
    logger.info("正在初始化 iMessage 服务...")
    try:
        imessage_service.initialize_monitor(on_new_message)
        imessage_service.initialize_outbound()
        logger.info("iMessage 服务初始化成功")
        
        # 启动消息队列处理任务
        asyncio.create_task(process_message_queue())
    except Exception as e:
        logger.error(f"iMessage 服务初始化失败: {e}", exc_info=True)
        logger.error("请确保已授予完全磁盘访问权限和自动化权限")
        # 即使初始化失败，也启动消息队列处理任务，避免应用崩溃
        try:
            asyncio.create_task(process_message_queue())
        except:
            pass
    
    yield
    
    # 关闭时
    logger.info("正在关闭 iMessage 服务...")
    imessage_service.stop()

app = FastAPI(title="iMessage Proxy", lifespan=lifespan)

# WebSocket 连接管理
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket 连接已建立，当前连接数: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        logger.info(f"WebSocket 连接已断开，当前连接数: {len(self.active_connections)}")
    
    async def send_message(self, message: dict):
        """向所有连接的客户端发送消息"""
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"发送消息失败: {e}")
                disconnected.append(connection)
        
        # 移除断开的连接
        for conn in disconnected:
            self.disconnect(conn)

manager = ConnectionManager()

# 消息队列，用于在线程间传递消息
message_queue = Queue()

# 消息回调函数（在监控线程中调用）
def on_new_message(message_data: dict):
    """新消息回调 - 将消息放入队列"""
    try:
        message_queue.put({
            'type': 'new_message',
            'data': message_data
        })
    except Exception as e:
        logger.error(f"处理新消息回调时出错: {e}", exc_info=True)

# 后台任务：处理消息队列
async def process_message_queue():
    """处理消息队列中的消息"""
    while True:
        try:
            # 非阻塞获取消息
            try:
                message = message_queue.get_nowait()
                await manager.send_message(message)
            except:
                # 队列为空，等待一小段时间
                await asyncio.sleep(0.1)
        except Exception as e:
            logger.error(f"处理消息队列时出错: {e}", exc_info=True)
            await asyncio.sleep(1)


# API 路由
@app.get("/")
async def read_root():
    """返回前端页面"""
    return FileResponse("frontend/dist/index.html")

@app.get("/api/contacts")
async def get_contacts():
    """获取联系人列表"""
    contacts = []
    for contact in imessage_service.contacts:
        contacts.append({
            'id': contact['id'],
            'name': contact.get('name', contact['id'])
        })
    return {'contacts': contacts}

@app.get("/api/messages/{contact_id}")
async def get_messages(contact_id: str, limit: int = 100):
    """获取指定联系人的历史消息"""
    from urllib.parse import unquote
    # URL 解码联系人 ID（处理邮箱地址中的 @ 符号）
    contact_id = unquote(contact_id)
    messages = imessage_service.get_recent_messages(contact_id, limit=limit)
    # 确保消息按时间倒序排序（最新的在前）
    messages.sort(key=lambda x: x.get('date', '') or '', reverse=True)
    # 历史消息 API 返回前再次清理乱码（历史消息走 attributedBody 解码，易含 U+FFFD）
    for m in messages:
        if 'text' in m and m['text']:
            m['text'] = sanitize_message_text(m['text'])
    return {'messages': messages}

class SendMessageRequest(BaseModel):
    contact_id: str
    text: str

@app.post("/api/send")
async def send_message(request: SendMessageRequest):
    """发送消息"""
    try:
        success = imessage_service.send_message(request.contact_id, request.text)
        if success:
            return {'success': True, 'message': '消息已发送'}
        else:
            logger.error(f"消息发送失败: contact_id={request.contact_id}")
            raise HTTPException(status_code=500, detail='消息发送失败')
    except Exception as e:
        logger.error(f"发送消息时出错: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f'消息发送失败: {str(e)}')

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket 端点，用于实时接收消息"""
    await manager.connect(websocket)
    try:
        while True:
            # 保持连接活跃，等待服务器推送消息
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# 静态文件服务（用于生产环境）
dist_path = Path("frontend/dist")
if dist_path.exists():
    # 静态资源（JS、CSS 等）
    assets_path = dist_path / "assets"
    if assets_path.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_path)), name="assets")
    
    # 其他静态文件（如 favicon）
    app.mount("/static", StaticFiles(directory=str(dist_path)), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8201)
