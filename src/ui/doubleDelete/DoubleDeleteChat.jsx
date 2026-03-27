import { useDispatch, useSelector } from "react-redux";
import "./DoubleDelete.css";
import { useState } from "react";
import { uiActions } from "../../store/uiSlice";
import { auth, db } from "../../firebase";
import { Timestamp, addDoc, arrayRemove, collection, deleteDoc, deleteField, doc, getDocs, limit, orderBy, query, updateDoc, where, writeBatch } from "firebase/firestore";
import { useNavigate } from "react-router";

export default function DoubleDeleteChat() {
  const [checked, setChecked] = useState(false);
  const chatInfo = useSelector((state) => state.chat.chatInfo);
  const deleteValue = useSelector((state) => state.chat.deleteValue);
  const currentUser = auth.currentUser;
  const nameOfChat = deleteValue?.[1]?.userInfo?.displayName ||
                    deleteValue?.[1]?.groupInfo?.displayName ||
                    deleteValue?.[1]?.channelInfo?.displayName;
  const isAdmin = (deleteValue?.[1]?.channelInfo?.admin || deleteValue?.[1]?.groupInfo?.admin) === currentUser.uid ;
  const chatType = {
    channel: deleteValue?.[1]?.channelInfo && true,
    group: deleteValue?.[1]?.groupInfo && true,
    user: deleteValue?.[1]?.userInfo && true
  }
  const dispatch = useDispatch();
  const navigate = useNavigate()

  
  const deleteChatHandler = async () => {
    if(document.URL.includes(encodeURIComponent(deleteValue?.[0]))){
      navigate('/')
    }
    try{
      const path = collection(db, "chats", deleteValue?.[0], "messages")
      const q = query(path, orderBy("date", "desc"), limit(501))

      const subCollections = (await getDocs(q));
      
    if (chatType.user) {
      const userId = deleteValue?.[1]?.userInfo?.uid;
      const chatID = deleteValue?.[0];
      dispatch(uiActions.setDoubleDeleteChat(false));
      
      if (checked) {
        updateDoc(doc(db, "userChats", currentUser.uid), {
          [chatID]: deleteField(chatID),
        });
        
        updateDoc(doc(db, "userChats", userId), {
          [chatID]: deleteField(chatID),
        });
        
        
        if (subCollections.size <= 500) {
          const batch = writeBatch(db);
          subCollections.forEach((doc) => batch.delete(doc.ref));
          await batch.commit();
        } else {
          await updateDoc(doc(db, "chats", chatID), {
          deleteNotice: "chatDeletion",
          date: Timestamp.now(),
        })
      }

        await deleteDoc(doc(db, "chats", chatID));
      } else {
        updateDoc(doc(db, "userChats", currentUser.uid), {                                                          
          [chatID]: deleteField(chatID),
        });
      }
    }
    
    if(!chatType.user){
      const chatID = deleteValue?.[0];
      const deletingMembers = deleteValue?.[1]?.members;
      const admin = deleteValue?.[1]?.channelInfo?.admin || deleteValue?.[1]?.groupInfo?.admin
      const collection = chatType.group ? 'userGroups': 'userChannels';
      const infoType = chatType.group ? '.groupInfo': '.channelInfo';
      const linkOrAbout = chatType.group ? 'about' : 'linkName';
      const linkOrAboutValue = deleteValue?.[1]?.groupInfo?.about || deleteValue?.[1]?.channelInfo?.linkName;
      dispatch(uiActions.setDoubleDeleteChat(false));
      
      if(checked && isAdmin){
        for (let i = 0; i < deletingMembers?.length; i++) {
          updateDoc(doc(db, collection, deletingMembers[i]?.uid), {
            [chatID]: deleteField(chatID)
          })
        }
        deleteDoc(doc(db, "chats", chatID));
      }else{
        for (let i = 0; i < deletingMembers?.length; i++) {
          if (deletingMembers[i]?.uid !== currentUser.uid) {
            updateDoc(doc(db, collection, deletingMembers[i]?.uid), {
              [chatID + ".members"]: arrayRemove({
                displayName: currentUser.displayName,
                photoURL: currentUser.photoURL,
                uid: currentUser.uid,
              }),
              [chatID + infoType]: {
                [linkOrAbout]: linkOrAboutValue,
                admin: admin,
                displayName: nameOfChat,
                photoURL: deleteValue?.[1]?.groupInfo?.photoURL || deleteValue?.[1]?.channelInfo?.photoURL,
                uid: deleteValue?.[1]?.groupInfo?.uid || deleteValue?.[1]?.channelInfo?.uid
              }
            });
          } else {
            updateDoc(doc(db, collection, currentUser.uid), {
              [chatID]: deleteField(chatID),
            });
          }
        }
      } 
    }
    
    dispatch(uiActions.setCondition('Chat deleted'))
    return ;
  }catch(err){
    dispatch(uiActions.setCondition('Something went wrong! Please try again later'))
  }
  }

  console.log(deleteValue);

  return (
    <div className="doubleDelete">
      <div>
        <p>
          {chatType.user ? "Delete" : isAdmin ? "Delete" : "Leave"}
          {(chatType.user && " user") ||
            (chatType.group && " group") ||
            (chatType.channel && " channel")}
        </p>
        <div>
          {(chatType.user || isAdmin) && <input
            type="checkbox"
            onChange={(e) => setChecked(e.target.checked)}
            title="Leave empty for deleting only yourself"
          />}
          <p style={isAdmin ? {width: '90%'} : {}}>
            {chatType.user && 
            <>
              Also delete for <span style={{fontWeight: '600'}}>{nameOfChat}</span>
            </>}
            {!chatType.user && 
            (isAdmin ?
             "Also delete for other members" :
             <>
              Are you sure you want to leave <span style={{fontWeight: '600'}}>{nameOfChat}</span>
             </>)
             }
          </p>
        </div>
        <div>
          <button
            onClick={() => {
              dispatch(uiActions.setDoubleDeleteChat(false));
            }}
          >
            cancel
          </button>
          <button onClick={() => deleteChatHandler()}>yes</button>
        </div>
      </div>
    </div>
  );
}
