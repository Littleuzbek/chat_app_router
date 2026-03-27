import "./About.css";
import defaultUser from "../../assets/defaultUser.png";
import defaultUsers from "../../assets/defaultUsers.jpg";
import { CgClose } from "react-icons/cg";
import AboutUser from "./AboutUser";
import { uiActions } from "../../store/uiSlice";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { doc, onSnapshot } from "firebase/firestore";
import AboutGroupAndChannel from "./AboutsGroupAndChannel";

export default function About() {
  const [about, setAbout] = useState([]);
  const [imgError, setImgError] = useState(false);
  const [toggleMemberList, setToggleMemberList] = useState(false);
  const chatInfo = useSelector((state) => state.chat.chatInfo);
  const dispatch = useDispatch();

  useEffect(() => {
    const userId = chatInfo?.userId;

      if(chatInfo?.chatType?.isUser){
        const FetchUserData = () => {
          onSnapshot(doc(db, "users", userId), (doc) => {
            if (doc.data()) {
              setAbout(doc.data());
            }
          });
        };
        
        return () => FetchUserData();
      }

      const collection = chatInfo?.chatType?.isGroup ? "userGroups" : "userChannels";

      if(!chatInfo?.chatType?.isUser){
        const FetchGroupAndChannelData = () => {
          onSnapshot(doc(db, collection, userId), (doc) => {
            if (doc.data()) {
              const allData = Object.entries( doc.data() );
              const filteredGroup = allData.find( (e) => e?.at(0) === (chatInfo?.groupData?.at(0) || chatInfo?.channelData?.at(0)) );
              setAbout(filteredGroup);
            }
          });
        };

        return () => FetchGroupAndChannelData();
      }

  }, [chatInfo]);

  return (
    <div
      className="aboutBackdrop"
      onClick={() => dispatch(uiActions.setAbout(false))}
    >
      <div
        className="about"
        onClick={(e) => e.stopPropagation()}
        style={toggleMemberList ? { height: "100%" } : {}}
      >
        <div className="aboutImg">
          <img
            onError={() => setImgError(true)}
            src={
              about?.photoURL
                ? (imgError ? defaultUser : about?.photoURL) : imgError
                ? defaultUsers
                : chatInfo?.channelData?.at(1)?.channelInfo?.photoURL ||
                  chatInfo?.groupData?.at(1)?.groupInfo?.photoURL || defaultUsers
            }
            alt=""
          />
        </div>
        <div className="aboutInfo">
          {chatInfo?.chatType?.isUser ? (
            <AboutUser aboutValue={about} />
          ) : (
            <AboutGroupAndChannel
              aboutValue={about}
              existingMembers={about?.[1]?.members || about?.[1]?.members}
              onToggleMemberList={setToggleMemberList}
              toggleMemberListVal={toggleMemberList}
            />
          )}
        </div>
        <CgClose
          className="closeAbout"
          onClick={() => dispatch(uiActions.setAbout(false))}
        />
      </div>
    </div>
  );
}
