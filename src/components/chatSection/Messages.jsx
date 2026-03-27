import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import './styles/ChatSection.css'
import { useDispatch, useSelector } from 'react-redux';
import ProgressBar from '../../ui/ProgressBar';
import SoloStatue from '../../assets/soloStatue.jpg'
import { auth, db } from '../../firebase';
import { uiActions } from '../../store/uiSlice';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { chatActions } from '../../store/ChatSlice';
import MessageContext from '../onContext/onMessageCtx/MessageContext';
import { useNavigate } from 'react-router';
// import { v4 as uuid } from "uuid";
const Message = lazy(() => import('./Message'))

export default function Messages({data, chatDocuments}) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [messages, setMessages] = useState([]);
  const [ctxMessage, setCtxMessages] = useState([]);
  const messageContext = useSelector((state) => state.ui.messageCtx);
  const uploadProgress = useSelector((state) => state.ui.uploadProgress);
  const currentUser = auth.currentUser;
  const chatContainerRef = useRef(null)
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // const mergeMessages = async () => {
    //   const encodedChatId = encodeURIComponent(data?.groupData?.at(0) || data?.channelData?.at(0) || data?.userData?.at(0));
    //   const isSessionChatId = sessionStorage.getItem(encodedChatId);
    //   const downloadableChatId = chatDocuments.slice(Number(isSessionChatId) || -1);
    //   let mergedMessages = [];
    
    //   const promises = downloadableChatId?.map((chatId) => {
      //     return new Promise((resolve) => {
        //       const unsubscribe = onSnapshot(doc(db, "chats", chatId, 'messages'), (doc) => {
          //         if (doc.exists()) {
            //           const newMessages = Object.entries(doc.data());
            //           mergedMessages = mergedMessages.length === 0
            //             ? newMessages
            //             : [...mergedMessages, ...newMessages];
            //         }
            //         resolve();  
            //       });
            
            //       return () => unsubscribe();
            //     });
            //   });
            
            //   await Promise.all(promises);
            
            //   setMessages(mergedMessages);
            //   dispatch(chatActions.setMessages(mergedMessages))
            // };
            
  useEffect(()=>{
    const getMessages = () => {
      const chatId = data?.userData || data?.groupData || data?.channelData;
      
      const FetchMessage = onSnapshot(doc(db, 'chats', chatId?.at(0)), (doc) => {
      if(doc?.data()?.deleteNotice){
        navigate("/")
      }
    })
    
    const FetchMessages = onSnapshot(collection(db, 'chats', chatId?.at(0), 'messages'), (query) => {
      const messages = [];
      
      query.forEach((doc)=>{
        messages.push({messageId: doc.id, ...doc.data()});
      })
        
      const sortedMessages = [...messages]?.sort((a, b) => a?.date - b?.date);

      setMessages(sortedMessages || [])
      dispatch(chatActions.setMessages(sortedMessages || []))
    })
    
    return () => {
      FetchMessage()
      FetchMessages()
    };
    }

    currentUser?.uid && getMessages()
  },[data])

  useEffect(()=>{
    if(uploadProgress === 100){
      setTimeout(() => {
        dispatch(uiActions.setUploadProgress(false))
      }, 100);
    }
  },[uploadProgress, dispatch])

  // const handleScroll = () => {
  //   if (chatContainerRef?.current) {
  //     const { scrollTop } = chatContainerRef.current;
  //     if (scrollTop === 0) {

  //       const encodedId = encodeURIComponent(data?.groupData?.at(0) || data?.channelData?.at(0) || data?.userData?.at(0));
  //       const hasStorageId = sessionStorage.getItem(encodedId);

  //       if(!hasStorageId) { 
  //         if(chatDocuments.length > 1){
  //           sessionStorage.setItem(encodedId, -2)
  //           mergeMessages()
  //         }
  //       }
  //       if(hasStorageId) {
  //         if(chatDocuments.length > 2){
  //           sessionStorage.setItem(encodedId, Number(hasStorageId) - 1)
  //           mergeMessages()
  //         }
  //       }
  //     }
  //   }
  // }

  const getPositionHandler = (e, forwardMessage) => {
    e.preventDefault();

    const members = (data?.channelData?.at(1)?.members || data?.groupData?.at(1)?.members);

    const senderInfo = data?.chatType?.isUser ?
      data?.userData?.at(1)?.userInfo :
      members?.filter((u) => u?.uid === forwardMessage?.senderId)?.[0];

    const changedForwardMessage = {
      ...forwardMessage,
      from: {
        chatId: forwardMessage?.documentId?.chatId,
        senderInfo: senderInfo
      }
    };

    setCtxMessages(changedForwardMessage);
    if (e?.clientX) {
      setPosition(() => ({ x: e.clientX + 20, y: e.clientY }));
    } else {
      setPosition(() => ({
        x: e?.touches[0]?.clientX + 20,
        y: e?.touches[0]?.clientY,
      }));
    }
    dispatch(
      uiActions.toggleContextValue({
        type: "message",
        value: true,
      })
    );
  };

  const closeContextMenu = () =>{
    dispatch(uiActions.toggleContextValue({
      type: 'message',
      value: false
    }))
    dispatch(uiActions.toggleContextValue({
      type: 'list',
      value: false
    }))
    dispatch(uiActions.setHeaderMenu(false))
  }

  return (
    <div 
    className='messages'
    onScroll={() => {
      // handleScroll();
      closeContextMenu();
    }}
    onClick={() => { closeContextMenu() }}
    onContextMenu={(e) => e.preventDefault()}
    ref={chatContainerRef}
    >
      {messages?.map((m) => (
        <Suspense fallback={"..."} key={m?.messageId}>
          {
            m?.deletedBy?.includes(currentUser?.uid) ||
          <Message message={m} key={m?.messageId} chatType={data?.chatType} onContextMenu={getPositionHandler}/>
          }
        </Suspense>
      ))}
      {uploadProgress && (
        <div className="uploading">
          <img src={currentUser?.photoURL} alt="" />
          <img src={SoloStatue} alt=""/>
          <ProgressBar progress={uploadProgress} />
        </div>
      )}
      {messageContext && (
        <MessageContext
          leftVal={position.x}
          topVal={position.y}
          messagesId={ctxMessage}
        />
      )}
    </div>
  )
}
