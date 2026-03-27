import { lazy, useEffect, useState } from 'react';
import Search from './Search'
import './styles/ListSection.css'
import User from './User'
import {auth, db} from '../../firebase'
import { useDispatch, useSelector } from 'react-redux';
import { doc, onSnapshot } from 'firebase/firestore';
// import {chatActions} from '../../store/ChatSlice'
import { uiActions } from '../../store/uiSlice';
import { chatActions } from '../../store/ChatSlice';
import { useNavigate } from 'react-router';
const ListContext = lazy(() => import("../onContext/onListCtx/ListContext"))

export default function ListSection() {
    const [chats, setChats] = useState([]);
    const [groups, setGroups] = useState([]);
    const [channels, setChannels] = useState([]);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [selectedUser, setSelectedUser] = useState();
    const listContext = useSelector((state) => state.ui.listCtx);
    // const nightMode = useSelector(state => state.menu.nightMode);
    // const user = useSelector((state) => state.chat.user);
    const currentUser = auth.currentUser;
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
      const getChats = () => {
        const fetchUsers = onSnapshot(
          doc(db, "userChats", currentUser.uid),
          (doc) => {
            if (doc.data()) {
              setChats(doc.data());
            }
          }
        );
  
        const fetchGroups = onSnapshot(
          doc(db, "userGroups", currentUser.uid),
          (doc) => {
            if (doc.data()) {
              setGroups(doc.data());
            } 
          }
        );
  
        const fetchChannels = onSnapshot(
          doc(db, "userChannels", currentUser.uid),
          (doc) => {
            if (doc.data()) {
              setChannels(doc.data());
            }
          }
        );
        return () => {
          fetchUsers();
          fetchGroups();
          fetchChannels();
        };
      };
      currentUser.uid && getChats();
    }, [currentUser.uid]);

    const all = Object?.entries({
      ...chats || {},
      ...groups || {},
      ...channels || {},
    });
    
    const getPositionHandler = (e, user) => {
      e.preventDefault();

      setSelectedUser(user);
      if(e?.clientX){
        setPosition(() => ({ x: e.clientX, y: e.clientY }));
      }else{
        setPosition(()=>({x: e?.touches[0]?.clientX, y: e?.touches[0]?.clientY }));
      }
      dispatch(
        uiActions.toggleContextValue({
          type: "list",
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
    <div className="List" 
    onClick={() => closeContextMenu()}
    onScroll={() => closeContextMenu()}
    onContextMenu={(e) => {e?.preventDefault(); navigate("/")}}
    >
      <Search />
      {all
        ?.sort((a, b) => b[1].date - a[1].date)
        ?.map(
          (chat) =>
            (chat?.[1]?.userInfo ||
              chat?.[1]?.groupInfo ||
              chat?.[1]?.channelInfo) && (
              <User
                chatVal={chat}
                onGetPosition={getPositionHandler}
                key={chat[0]}
              />
            )
        )}
      {listContext && (
        <ListContext
          leftVal={position.x}
          topVal={position.y}
          selectedUser={selectedUser}
        />
      )}
    </div>
  );
}
