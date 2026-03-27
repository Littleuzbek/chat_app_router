import './styles/ChatSection.css'
import defaultUser from '../../assets/defaultUser.png'
import defaultUsers from '../../assets/defaultUsers.jpg'

import { FaAngleDown } from "react-icons/fa";
import { FaAngleUp } from "react-icons/fa";
import { AiOutlineDelete } from "react-icons/ai";
import { IoPersonAdd } from "react-icons/io5";
import { CgClose } from "react-icons/cg";
import { FaArrowLeft } from "react-icons/fa6";
import { IoMdSearch } from "react-icons/io";
import { CiMenuKebab } from "react-icons/ci";
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { chatActions } from '../../store/ChatSlice';
import { Helmet } from 'react-helmet';
import { uiActions } from '../../store/uiSlice';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../../firebase';


export default function Header({headerVal}) {
  const [headerValue, setHeaderValue] = useState([]);
  const [toggleSearche, setToggleSearche] = useState(false);
  const [imgError, setImgError] = useState(false)
  const [results, setResults] = useState([]);
  const searchResult = useSelector((state) => state.chat.searchResult);
  const messages = useSelector(state => state.chat.messages);
  const headerMenu = useSelector(state => state.ui.headerMenu);
  // const chatId = useSelector((state) => state.chat.chatId);
  // const nightMode = useSelector((state) => state.menu.nightMode);
  const  currentUser = auth.currentUser;
  const chatPhotoURL = headerValue?.photoURL || headerValue?.groupInfo?.photoURL || headerValue?.channelInfo?.photoURL;
  const chatName = headerValue?.displayName || headerValue?.groupInfo?.displayName || headerValue?.channelInfo?.displayName;
  const isAdmin = (headerVal?.channelData?.[1]?.channelInfo?.admin || headerVal?.groupData?.[1]?.groupInfo?.admin) === currentUser.uid ;
  const dispatch = useDispatch();

  useEffect(()=>{
    setImgError(false)
  }, [headerValue])

  useEffect(() => {
    const collection = headerVal?.chatType?.isUser ? 'users' : 
    ( headerVal?.chatType?.isGroup ? 'userGroups' : 'userChannels' );

    const FetchData = onSnapshot(doc(db, collection, headerVal?.userId), (doc) => {
      if( !headerVal?.chatType?.isUser ){
          const allData = Object.entries( doc.data() );
          const filteredChat = allData.find( (e) => e?.at(0) === (headerVal?.groupData?.at(0) || headerVal?.channelData?.at(0)) );
          setHeaderValue( filteredChat?.at(1) );
      }else{
          setHeaderValue( doc.data() );
      }
    })
    
    return () => FetchData();
  }, [headerVal])

  const SearcheHandler = (text) => {
    const filteredMessage = messages.filter(
      (m) => m.text.toLowerCase().includes( text.toLowerCase() )
    );

    if( filteredMessage.length >= 2 ) {
      setResults(filteredMessage)
      dispatch(chatActions.setSearchResult(filteredMessage.at(-1)));
    } else {
      dispatch(chatActions.setSearchResult(filteredMessage.at(-1)));
    }
  };

  const ResultViewer = (cmd) => {
    const previousValue = results.indexOf(searchResult);

    if(cmd === 'up'){
      const firstValue = results.at(0);

      return firstValue === searchResult ?  
        dispatch(chatActions.setSearchResult(results?.at( -1 ))) :
        dispatch(chatActions.setSearchResult(results?.at( previousValue - 1 )));
    }

      if(cmd === 'down'){
        const lastValue = results.at(-1);

        return lastValue === searchResult ?  
        dispatch(chatActions.setSearchResult(results?.at( 0 ))) :
        dispatch(chatActions.setSearchResult(results?.at( previousValue + 1 )));

    }
  }

  const addMemberHandler = () => {
    dispatch(uiActions.setHeaderMenu(false))
    dispatch(uiActions.setAddMembers(true));
  };
  
  // const deleteHandler = () => {
  //   dispatch(
  //     chatActions.setDeletingChat({
  //       chatId:
  //         (user.type === "user" && chatId) ||
  //         (user.type === "group" && user.value.uid) ||
  //         (user.type === "channel" && user.value.uid),
  //       info: user.value,
  //       members: user.members,
  //       type: user.type,
  //     })
  //   );
  //   dispatch(uiActions.setDoubleDelete(true));
  //   dispatch(chatActions.setHeaderMenu(false))
  // };

  const closeContextMenu = () =>{
    dispatch(uiActions.toggleContextValue({
      type: 'message',
      value: false
    }))
    dispatch(uiActions.toggleContextValue({
      type: 'list',
      value: false
    }))
  }

  
  return (
    <>
      <Helmet>
        <title>{chatName}</title>
      </Helmet>
      <div
        className='header'
        // className={nightMode ? "headerNight" : "header"}
        onClick={() => {
          dispatch(uiActions.setHeaderMenu(false))
          dispatch(uiActions.setAbout(true));
          closeContextMenu()
        }}
      >
        <FaArrowLeft
          className='backToChat'
        //   onClick={(e) => {
        //     e.stopPropagation();
        //     dispatch(chatActions.changeUser(false));
        //     dispatch(chatActions.setSelected(false));
        //     dispatch(chatActions.setHeaderMenu(false))
        //   }}
        />
        <img
          src={imgError ? 
            (headerValue?.channelInfo || headerValue?.groupInfo ? defaultUsers :  defaultUser) : 
            chatPhotoURL || (headerValue?.channelInfo || headerValue?.groupInfo ? defaultUsers :  defaultUser)
          }
          alt=""
          onError={()=> setImgError(true)}
        />
        <div style={toggleSearche ? results.length > 0 ?  { width: "55%" } : { width: "60%" } : {}}>
          <p>{chatName}</p>
          <p>Online</p>
        </div>
         { results.length > 0 &&
          <span className='searchResultSlider' onClick={(e) => e.stopPropagation()}>
            <p>{results.length}</p>
            <FaAngleUp className='btn' onClick={ () => ResultViewer('up')}/>
            <FaAngleDown className='btn' onClick={ () => ResultViewer('down')}/>
          </span>}
        {toggleSearche ? (
          <>
            <input
              onClick={(e) => e.stopPropagation()}
              onKeyUp={(e) => {return e.target.value === '' ? setResults(false) : SearcheHandler(e?.target?.value)}}
            />
            <CgClose
              className="btn"
              onClick={(e) => {
                e.stopPropagation();
                setToggleSearche(false);
                setResults([])
                dispatch(uiActions.setSearchResult(false));
                dispatch(uiActions.setHeaderMenu(false))
            }}
            />
          </>
        ) : (
          <IoMdSearch
            className='btn'
            onClick={(e) => {
              e.stopPropagation();
              setToggleSearche(true);
              dispatch(uiActions.setHeaderMenu(false))
            }}
          />
        )}
        <CiMenuKebab
          className='btn'
          onClick={(e) => {
            e.stopPropagation();
            dispatch(uiActions.setHeaderMenu(!headerMenu))
            dispatch(chatActions.setSearchResult(false));
            closeContextMenu()
          }}
        />
      </div>
      {headerMenu && (
        <div className="headerOption" >
          { !headerVal?.chatType?.isUser && (
            <div onClick={() => {
                addMemberHandler();
              }}
            >
              <IoPersonAdd />
              <p>Add member</p>
            </div>
          )}
          <div onClick={() => {
             dispatch(chatActions.setDeleteValue(
              headerVal?.userData || headerVal?.groupData || headerVal?.channelData
             ));
             dispatch(uiActions.setDoubleDeleteChat(true));
             dispatch(uiActions.setHeaderMenu(false))
             closeContextMenu()
          }}>
            <AiOutlineDelete />
            <p>
              { headerVal?.chatType?.isUser ? 
              "Delete chat" : isAdmin 
              ? (headerVal?.chatType?.isGroup && "Delete group") ||
              (headerVal?.chatType?.isChannel && "Delete channel")
               : (headerVal?.chatType?.isGroup && "Leave group") ||
              (headerVal?.chatType?.isChannel && "Leave channel")
              }
            </p>
          </div>
        </div>
      )}
    </>
  )
}
