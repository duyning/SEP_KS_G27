/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp trạng thái và thao tác dùng chung cho nhắn tin.
 * Được tham chiếu từ «ConversationList.jsx», «GroupChatThread.jsx», «MessageThread.jsx», «MessagingDock.jsx», «MessagingContext.jsx», «MessagesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useMessaging».
 * messagingState.js · F00444 · docs/modules/M13.md.
 */
import {createContext,useContext} from 'react';

export const MessagingContext=createContext(null);
/* Điểm gọi chính gồm «useContext». H01924 được tham chiếu từ ConversationList, GroupChatThread. */
export const useMessaging=()=>useContext(MessagingContext);
