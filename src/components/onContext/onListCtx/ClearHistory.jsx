import React from "react";
import "../Oncontext.css";
import { useDispatch, useSelector } from "react-redux";
import { collection, doc, getDoc, getDocs, updateDoc, writeBatch } from "firebase/firestore";
import { auth, db } from "../../../firebase";

export default function ClearHistory({ selectedUser, isUserChat, isAdmin}) {
  const chatInfo = useSelector((state) => state.chat.chatInfo);
  const currentUser = auth.currentUser
  const chatId = selectedUser?.[0];
  const dispatch = useDispatch()
  
  const chatHandler = async (actionType) => {
    try{
      const path = collection(db, "chats", chatId, "messages");
      let messageSnapshot = await getDocs(path);

      while (!messageSnapshot.empty) {
      const batch = writeBatch(db);
      
      // if(actionType === "delete"){
      //   messageSnapshot.docs.forEach((doc) => {
      //     batch.delete(doc.ref);
      //   });
      // }

      if(actionType === "update"){
        console.log('work');
        messageSnapshot.docs.forEach((doc) => {
          batch.update(doc.ref, {deletedBy: [currentUser.uid]});
        });
      }
      
      const a = await batch.commit();
      console.log(a);

      messageSnapshot = await getDocs(path);
      }
    }catch(err){console.log(err);}
  };

  const clearHistoryHandler = async () => {
    try {
    
      if (isUserChat) {
        const userId = selectedUser?.[1]?.userInfo?.uid;
        await chatHandler("delete");

        await updateDoc(doc(db, "userChats", currentUser?.uid), {
          [chatId + ".lastMessage"]: {
            text: "",
          },
        });

        await updateDoc(doc(db, "userChats", userId), {
          [chatId + ".lastMessage"]: {
            text: "",
          },
        });
      }

      if(!isUserChat){
        const Collection = selectedUser?.[1]?.groupInfo ? "userGroups" : "userChannels";
        const members = selectedUser?.[1]?.members;
        if(isAdmin){
          await chatHandler("delete");

          for (let i = 0; i < members.length; i++) {
            await updateDoc(doc,(db, Collection, members), {
              [chatId + ".lastMessage"]: {
                text: ""
              }
            })         
          }
        }else{
          await chatHandler("update")
        }
      }

    } catch (err) {
      console.log(err);
    }
  };
                                      
  return (
    <div
      className="clearHistory"
      // onClick={() => clearHistoryHandler()}
    >
      Clear history
    </div>
  );
}
