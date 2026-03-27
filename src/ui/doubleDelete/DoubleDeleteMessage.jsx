import { useState } from "react";
import "./DoubleDelete.css";
import {
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import { useDispatch, useSelector } from "react-redux";
import { chatActions } from "../../store/ChatSlice";
import { uiActions } from "../../store/uiSlice";

export default function DoubleDeleteMessage() {
  const [checked, setChecked] = useState(false);
  const chatInfo = useSelector((state) => state.chat.chatInfo);
  const deleteValue = useSelector((state) => state.chat.deleteValue);
  const messages = useSelector(state => state.chat.messages);
  const currentUser = auth.currentUser;
  const nameOfChat = chatInfo?.userData?.at(1)?.userInfo?.displayName;
  const chatId = chatInfo?.userData?.at(0) || chatInfo?.groupData?.at(0) || chatInfo?.channelData?.at(0); 
  const members = chatInfo?.groupData?.at(1)?.members || chatInfo?.channelData?.at(1)?.members
  const collection = 
  (chatInfo?.chatType?.isUser && "userChats") || 
  (chatInfo?.chatType?.isGroup && "userGroups") || 
  (chatInfo?.chatType?.isChannel && "userChannels");
  const dispatch = useDispatch();

  const updateUserListMessage = async (documentId, text, date) => {
    if(documentId){
      await updateDoc(doc(db, collection, documentId), {
        [chatId + ".lastMessage"]: {
          text: text,
        },
        [chatId + ".date"]: date,
      });
    }
  }
  

  const deleteMessage = async () => {
    try {
      const isLastMessage =
      messages
      ?.filter((m) => !m?.deletedBy?.includes(currentUser?.uid))
      ?.at(-1)?.messageId === deleteValue?.messageId;
      const secondLastMessage = messages
      ?.filter((m) => !m?.deletedBy?.includes(currentUser?.uid))
      ?.at(-2);
      const deletedBy = deleteValue?.deletedBy
      ? [...deleteValue?.deletedBy, currentUser?.uid]
      : [currentUser?.uid];
      const alreadyDeletedFromAll = members?.filter((u) => deletedBy?.includes(u?.uid))?.length === members?.length;
      const alreadyDeletedFromUserChat = deletedBy?.length === 2 && chatInfo?.chatType?.isUser;
      const messagePath = doc(db, "chats", chatId, "messages", deleteValue?.messageId)
      
      if(checked){
        deleteDoc(messagePath)
      }else{
        if(alreadyDeletedFromUserChat){
          deleteDoc(messagePath)
        }else if(chatInfo?.chatType?.isChannel){
          deleteDoc(messagePath)
        }else if(chatInfo?.chatType?.isGroup && alreadyDeletedFromAll){
          deleteDoc(messagePath)
        }else{
          updateDoc(messagePath, {
            deletedBy: deletedBy
          });
        }
      }
      
      if (secondLastMessage && isLastMessage) {
        const text = secondLastMessage?.text;
        const date = secondLastMessage?.date;
        
        if(chatInfo?.chatType?.isUser){
          updateUserListMessage(currentUser.uid, text, date);
          if(checked){
            const isOthersUsersLastMessage =  messages
            ?.filter((m) => !m?.deletedBy?.includes(chatInfo?.userId))
            ?.at(-1)?.messageId === deleteValue?.messageId;
            
            updateUserListMessage(isOthersUsersLastMessage && chatInfo?.userId, text, date);
          }
        }
        
        if(!chatInfo?.chatType?.isUser){
          if(checked){
            for (let i = 0; i < members.length; i++) {
              const isOthersUsersLastMessage =  messages
              ?.filter((m) => !m?.deletedBy?.includes(members[i]?.uid))
              ?.at(-1)?.messageId === deleteValue?.messageId;
              
              updateUserListMessage(isOthersUsersLastMessage && members[i]?.uid, text, date)
            }
          }else{
            updateUserListMessage(currentUser.uid, text, date);
          }
        }
        
      } else if (!secondLastMessage) {
        
        if(chatInfo?.chatType?.isUser){
          updateUserListMessage(currentUser.uid, "", "");
          if(checked){
            const isOthersUsersLastMessage =  messages
            ?.filter((m) => !m?.deletedBy?.includes(chatInfo?.userId))
            ?.at(-1)?.messageId === deleteValue?.messageId;
            
            updateUserListMessage(isOthersUsersLastMessage && chatInfo?.userId, "", "");
          }
        }

        if(!chatInfo?.chatType?.isUser){
          if(checked){
            for (let i = 0; i < members.length; i++) {
              const isOthesrUsersLastMessage =  messages
              ?.filter((m) => !m?.at(1)?.deletedBy?.includes(members[i]?.uid))
              ?.at(-1)?.messageId === deleteValue?.messageId;
              
              updateUserListMessage(isOthesrUsersLastMessage && members[i]?.uid, "", "")
            }
          }else{
            updateUserListMessage(currentUser.uid, "", "");
          }
        }
        
      }

      dispatch(uiActions.setDoubleDeleteMessage(false));
      dispatch(uiActions.setCondition('Message deleted'))

    } catch (error) {
      console.log(error);
      dispatch(uiActions.setDoubleDeleteMessage(false));
      dispatch(uiActions.setCondition('Failed to delete'))
    }
    };

    return (
      <div className="doubleDelete">
        <div>
          <p>Delete message</p>
          <div>
            {chatInfo?.chatType?.isChannel || <input
              type="checkbox"
              onChange={(e) => setChecked(e.target.checked)}
            />}
            <p>
             { chatInfo?.chatType?.isChannel ?
              "Are you sure you want to delete this message" :
              "Also delete from "}
            </p>
            <p
              style={{
                fontWeight: 'bold',
                borderRadius: "10px",
              }}
            >
              { chatInfo?.chatType?.isChannel || 
              (chatInfo?.chatType?.isUser ? nameOfChat : 'all members') }
            </p>
          </div>
          <div>
            <button 
            onClick={() => {
              dispatch(uiActions.setDoubleDeleteMessage(false));
              dispatch(chatActions.setDeleteType(false));
            }}
            >
              cancel
            </button>
            <button 
            onClick={() => deleteMessage()}
            >yes</button>
          </div>
        </div>
      </div>
  );
}
