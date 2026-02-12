"""iMessage 服务封装"""
import json
import logging
import re
import concurrent.futures
import asyncio
import subprocess
from typing import Callable, List, Optional
from pathlib import Path

from imessage_monitor import iMessageMonitor, ImessageOutbound
from imessage_monitor.config import ContactFilter, Config

logger = logging.getLogger(__name__)

# 移除 attributedBody 解码产生的无效字符
# U+FFF0-U+FFFF: Unicode Specials（含 U+FFFD=�, U+FFFC 等）
# U+FEFF: BOM
_SANITIZE_PATTERN = re.compile(r'[\ufeff\ufff0-\uffff]+')


def _extract_message_text(msg: dict) -> str:
    """从消息字典中提取文本，decoded_attributedBody_data 是 dict 需取 text_content"""
    text = msg.get('message_text') or msg.get('text') or msg.get('body') or msg.get('content') or ''
    if text:
        return text
    text = msg.get('decoded_attributed_body')
    if text and isinstance(text, str):
        return text
    data = msg.get('decoded_attributedBody_data')
    if isinstance(data, dict):
        text = data.get('text_content') or ''
        if not text and data.get('extractable_strings'):
            text = data['extractable_strings'][0] if data['extractable_strings'] else ''
    elif isinstance(data, str):
        text = data
    else:
        text = ''
    return text or ''


def sanitize_message_text(text) -> str:
    """清理消息文本，移除 U+FFFD 等 attributedBody 解码产生的无效字符（可导出供 API 层使用）"""
    if text is None:
        return ''
    if not isinstance(text, str):
        text = str(text)
    text = _SANITIZE_PATTERN.sub('', text)
    return text.strip()


class IMessageService:
    """iMessage 服务类"""
    
    def __init__(self, config_path: str = "config.json"):
        """初始化服务
        
        Args:
            config_path: 配置文件路径
        """
        self.config_path = Path(config_path)
        self.contacts = self._load_contacts()
        self.monitor: Optional[iMessageMonitor] = None
        self.outbound: Optional[ImessageOutbound] = None
        self.message_callback: Optional[Callable] = None
        # 使用线程池执行 AppleScript 调用，避免事件循环冲突
        self.executor = concurrent.futures.ThreadPoolExecutor(max_workers=1)
        
    def _load_contacts(self) -> List[dict]:
        """加载联系人配置"""
        if not self.config_path.exists():
            logger.warning(f"配置文件 {self.config_path} 不存在，使用空列表")
            return []
        
        try:
            with open(self.config_path, 'r', encoding='utf-8') as f:
                config = json.load(f)
                return config.get('contacts', [])
        except Exception as e:
            logger.error(f"加载配置文件失败: {e}")
            return []
    
    def get_contact_ids(self) -> List[str]:
        """获取所有联系人的 ID 列表"""
        return [contact['id'] for contact in self.contacts]
    
    def get_contact_name(self, contact_id: str) -> str:
        """根据 ID 获取联系人名称"""
        for contact in self.contacts:
            if contact['id'] == contact_id:
                return contact.get('name', contact_id)
        return contact_id
    
    def initialize_monitor(self, message_callback: Callable):
        """初始化消息监控
        
        Args:
            message_callback: 新消息回调函数
        """
        self.message_callback = message_callback
        
        # 配置联系人过滤（只监控配置的联系人）
        contact_ids = self.get_contact_ids()
        
        try:
            # 根据文档，iMessageMonitor 可以无参数初始化
            # 配置通过 Config 对象设置，但需要在初始化后应用
            # 先使用默认初始化
            self.monitor = iMessageMonitor()
            self.monitor.start(message_callback=self._handle_message)
            logger.info(f"iMessage 监控已启动，监控 {len(contact_ids)} 个联系人")
        except Exception as e:
            logger.error(f"初始化监控器失败: {e}", exc_info=True)
            raise
    
    def _handle_message(self, message):
        """处理新消息"""
        if self.message_callback:
            try:
                # 如果消息是字典类型
                if isinstance(message, dict):
                    # 获取 handle_id（可能是数字或字符串）
                    handle_id_raw = message.get('handle_id') or message.get('handle')
                    handle_id_str = message.get('handle_id_str') or message.get('uncanonicalized_id')
                    chat_identifier = message.get('chat_identifier')
                    
                    # 优先使用字符串形式的 handle_id（实际的邮箱/电话号码）
                    if handle_id_str:
                        handle_id = handle_id_str
                    elif chat_identifier:
                        handle_id = chat_identifier
                    else:
                        handle_id = str(handle_id_raw) if handle_id_raw else None
                    
                    # 获取文本内容
                    msg_text = sanitize_message_text(_extract_message_text(message))
                    
                    msg_date = message.get('date') or message.get('timestamp')
                    # 正确获取 is_from_me（可能是布尔值或整数 0/1）
                    is_from_me_raw = message.get('is_from_me') or message.get('isFromMe')
                    if is_from_me_raw is None:
                        is_from_me = False
                    elif isinstance(is_from_me_raw, bool):
                        is_from_me = is_from_me_raw
                    elif isinstance(is_from_me_raw, (int, float)):
                        is_from_me = bool(is_from_me_raw)
                    else:
                        is_from_me = bool(is_from_me_raw)
                    msg_id = message.get('message_guid') or message.get('guid') or message.get('id')
                else:
                    # 尝试多种方式获取文本内容
                    msg_text = None
                    text_fields = ['text', 'body', 'message_text', 'content', 'message', 'messageText', 'text_content']
                    for field in text_fields:
                        if hasattr(message, field):
                            try:
                                value = getattr(message, field)
                                if value:
                                    msg_text = value
                                    break
                            except:
                                pass
                    
                    if not msg_text:
                        try:
                            if hasattr(message, 'text'):
                                msg_text = message.text
                        except:
                            pass
                    
                    if not msg_text:
                        msg_text = ''
                    else:
                        msg_text = sanitize_message_text(str(msg_text))
                    
                    handle_id = getattr(message, 'handle_id', None) or getattr(message, 'handle', None) or getattr(message, 'handle_id', None)
                    msg_date = getattr(message, 'date', None) or getattr(message, 'timestamp', None)
                    is_from_me = bool(getattr(message, 'is_from_me', False) or getattr(message, 'isFromMe', False))
                    msg_id = getattr(message, 'guid', None) or getattr(message, 'id', None)
                
                # 过滤：只处理配置的联系人的消息
                contact_ids = self.get_contact_ids()
                
                # 检查 handle_id 是否匹配配置的联系人
                # handle_id 可能是数字、邮箱或电话号码
                handle_id_str = str(handle_id) if handle_id else None
                is_matching = False
                
                if handle_id_str:
                    # 直接匹配（精确匹配）
                    if handle_id_str in contact_ids:
                        is_matching = True
                    else:
                        # 尝试部分匹配（处理邮箱地址可能的大小写或格式差异）
                        handle_id_lower = handle_id_str.lower()
                        for contact_id in contact_ids:
                            contact_id_str = str(contact_id).lower()
                            if contact_id_str == handle_id_lower:
                                is_matching = True
                                break
                            # 检查是否是邮箱地址的部分匹配
                            if '@' in handle_id_lower and '@' in contact_id_str:
                                handle_email = handle_id_lower.split('@')[0]
                                contact_email = contact_id_str.split('@')[0]
                                if handle_email == contact_email:
                                    is_matching = True
                                    break
                
                if not is_matching:
                    return
                
                # 处理日期格式
                if msg_date:
                    # 如果是 datetime 对象，转换为字符串
                    if hasattr(msg_date, 'isoformat'):
                        msg_date = msg_date.isoformat()
                    elif isinstance(msg_date, (int, float)):
                        # 如果是时间戳，转换为 ISO 格式
                        from datetime import datetime
                        msg_date = datetime.fromtimestamp(msg_date / 1000000000 if msg_date > 1e10 else msg_date).isoformat()
                
                message_data = {
                    'id': msg_id or f"msg_{id(message)}",
                    'text': sanitize_message_text(msg_text),
                    'date': msg_date,
                    'is_from_me': is_from_me,
                    'contact_id': handle_id,
                    'contact_name': self.get_contact_name(handle_id) if handle_id else '',
                }
                self.message_callback(message_data)
            except Exception as e:
                logger.error(f"处理消息时出错: {e}", exc_info=True)
                # 打印完整的异常信息
                import traceback
                logger.error(traceback.format_exc())
    
    def initialize_outbound(self):
        """初始化消息发送服务"""
        self.outbound = ImessageOutbound()
    
    def _send_message_in_thread(self, contact_id: str, text: str) -> bool:
        """在线程中发送消息（创建新的事件循环）"""
        try:
            # 在线程中创建新的事件循环
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            try:
                if not self.outbound:
                    self.initialize_outbound()
                success = self.outbound.send_message_applescript(contact_id, text)
                return success
            finally:
                loop.close()
        except Exception as e:
            logger.error(f"在线程中发送消息时出错: {e}", exc_info=True)
            return False
    
    def send_message(self, contact_id: str, text: str) -> bool:
        """发送消息
        
        Args:
            contact_id: 联系人 ID
            text: 消息内容
            
        Returns:
            是否发送成功
        """
        try:
            # 在线程池中执行 AppleScript 调用，避免事件循环冲突
            future = self.executor.submit(
                self._send_message_in_thread,
                contact_id,
                text
            )
            success = future.result(timeout=30)  # 30秒超时
            if not success:
                logger.error(f"消息发送失败到 {contact_id}")
            return success
        except concurrent.futures.TimeoutError:
            logger.error(f"发送消息超时到 {contact_id}")
            return False
        except Exception as e:
            logger.error(f"发送消息时出错: {e}", exc_info=True)
            return False
    
    def get_recent_messages(self, contact_id: str, limit: int = 100) -> List[dict]:
        """获取最近的消息
        
        Args:
            contact_id: 联系人 ID
            limit: 消息数量限制
            
        Returns:
            消息列表
        """
        if not self.monitor:
            logger.error("Monitor 未初始化，无法获取消息")
            return []
        
        try:
            messages = self.monitor.get_recent_messages(limit=limit)
            result = []
            for msg in messages:
                # 处理字典或对象类型的消息
                if isinstance(msg, dict):
                    msg_contact_id_raw = msg.get('handle_id')
                    msg_contact_id_str = msg.get('handle_id_str') or msg.get('uncanonicalized_id')
                    msg_contact_id = msg_contact_id_str if msg_contact_id_str else msg_contact_id_raw
                    if isinstance(msg_contact_id, (int, float)):
                        msg_contact_id = str(msg_contact_id)
                else:
                    msg_contact_id_raw = getattr(msg, 'handle_id', None) or getattr(msg, 'handle', None)
                    msg_contact_id_str = getattr(msg, 'handle_id_str', None) or getattr(msg, 'uncanonicalized_id', None)
                    msg_contact_id = msg_contact_id_str if msg_contact_id_str else msg_contact_id_raw
                    if isinstance(msg_contact_id, (int, float)):
                        msg_contact_id = str(msg_contact_id)
                
                # 只返回指定联系人的消息（支持字符串和数字比较）
                if str(msg_contact_id) == str(contact_id):
                    # 尝试多种方式获取文本内容
                    msg_text = None
                    
                    if isinstance(msg, dict):
                        msg_text = sanitize_message_text(_extract_message_text(msg))
                    else:
                        # 对象类型：尝试多个字段
                        text_fields = ['message_text', 'text', 'body', 'content', 'message', 'messageText']
                        for field in text_fields:
                            if hasattr(msg, field):
                                value = getattr(msg, field)
                                if value:
                                    msg_text = sanitize_message_text(str(value))
                                    break
                    
                    if not msg_text:
                        msg_text = ''
                    
                    # 处理日期格式
                    msg_date = getattr(msg, 'date', None) or getattr(msg, 'timestamp', None)
                    if msg_date:
                        # 如果是 datetime 对象，转换为字符串
                        if hasattr(msg_date, 'isoformat'):
                            msg_date = msg_date.isoformat()
                        elif isinstance(msg_date, (int, float)):
                            # 如果是时间戳，转换为 ISO 格式
                            from datetime import datetime
                            msg_date = datetime.fromtimestamp(msg_date / 1000000000 if msg_date > 1e10 else msg_date).isoformat()
                    
                    # 正确获取 is_from_me
                    if isinstance(msg, dict):
                        is_from_me_raw = msg.get('is_from_me') or msg.get('isFromMe')
                        if is_from_me_raw is None:
                            is_from_me = False
                        elif isinstance(is_from_me_raw, bool):
                            is_from_me = is_from_me_raw
                        elif isinstance(is_from_me_raw, (int, float)):
                            is_from_me = bool(is_from_me_raw)
                        else:
                            is_from_me = bool(is_from_me_raw)
                    else:
                        is_from_me_raw = getattr(msg, 'is_from_me', None) or getattr(msg, 'isFromMe', None)
                        if is_from_me_raw is None:
                            is_from_me = False
                        elif isinstance(is_from_me_raw, bool):
                            is_from_me = is_from_me_raw
                        elif isinstance(is_from_me_raw, (int, float)):
                            is_from_me = bool(is_from_me_raw)
                        else:
                            is_from_me = bool(is_from_me_raw)
                    
                    result.append({
                        'id': getattr(msg, 'guid', None) or getattr(msg, 'id', None) or f"msg_{id(msg)}" if not isinstance(msg, dict) else (msg.get('message_guid') or msg.get('guid') or msg.get('id') or f"msg_{id(msg)}"),
                        'text': sanitize_message_text(msg_text),
                        'date': msg_date,
                        'is_from_me': is_from_me,
                        'contact_id': msg_contact_id,
                        'contact_name': self.get_contact_name(msg_contact_id),
                    })
            
            return result
        except Exception as e:
            logger.error(f"获取消息时出错: {e}", exc_info=True)
            return []
    
    def stop(self):
        """停止监控"""
        if self.monitor:
            self.monitor.stop()
        # 关闭线程池
        if hasattr(self, 'executor'):
            self.executor.shutdown(wait=True)
