import { AiOutlineLoading } from "react-icons/ai";
import { FaSortUp } from "react-icons/fa6";
import { FaSortDown } from "react-icons/fa";
import { FaPencil } from "react-icons/fa6";
import { GrStatusGood } from "react-icons/gr";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import AboutMembers from "./AboutMembers";
import { useRef, useState } from "react";
// import AboutMembers from "./AboutMembers";

export default function AboutGroupAndChannel({
  toggleMemberListVal,
  onToggleMemberList,
  aboutValue,
  existingMembers,
}) {
  const [changeName, setChangeName] = useState(false);
  const [changeLinkName, setChangeLinkName] = useState(false);
  const [loadingName, setLoadingName] = useState(false);
  const [loadingLinkName, setLoadingLinkName] = useState(false);
  // const user = useSelector((state) => state.chat.user);
  // const nightMode = useSelector((state) => state.menu.nightMode);
  const nameText = useRef();
  const linkAndAboutText = useRef();
  const currentUser = auth.currentUser;

  const collection = aboutValue?.at(1)?.groupInfo ? "userGroups" : "userChannels";
  const documentID = aboutValue?.at(0);
  const members = existingMembers ? existingMembers : [];
  const infoType = aboutValue?.at(1)?.groupInfo ? "groupInfo" : "channelInfo";
  const admin = aboutValue?.at(1)?.groupInfo?.admin || aboutValue?.at(1)?.channel?.admin;
  const photoURL = aboutValue?.at(1)?.groupInfo?.photoURL || aboutValue?.at(1)?.channelInfo?.photoURL;
  const displayName = aboutValue?.at(1)?.groupInfo?.displayName || aboutValue?.at(1)?.channelInfo?.displayName;
  const isAdmin =
    (aboutValue?.at(1)?.groupInfo?.admin || aboutValue?.at(1)?.channelInfo?.admin) === currentUser.uid;

  const linkAndAboutChangeHandler = async () => {
    const linkNameInLowerCase = linkAndAboutText?.current?.value.toLowerCase();
    const newAboutText = linkAndAboutText?.current?.value;

    try {
      if (linkAndAboutText?.current?.value !== "") {
        setLoadingLinkName(true);

        const groupInfoValue = {
          admin: admin,
          displayName: displayName,
          photoURL: photoURL || null,
          uid: documentID,
        };

        for (let i = 0; i < members.length; i++) {
          await updateDoc(doc(db, collection, members[i]?.uid), {
            [documentID + `.${infoType}`]: aboutValue?.at(1)?.groupInfo
              ? { ...groupInfoValue, about: newAboutText }
              : { ...groupInfoValue, linkName: linkNameInLowerCase },
          });
        }

        setLoadingLinkName(false);
        setChangeLinkName(false);
      } else {
        setChangeLinkName(false);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const nameChangeHandler = async () => {
    const aboutAndLink = aboutValue?.at(1)?.groupInfo?.about || aboutValue?.at(1)?.channelInfo?.linkName;

    if (nameText?.current?.value !== "") {
      setLoadingName(true);

      const groupInfoValue = {
        admin: admin,
        displayName: nameText?.current?.value,
        photoURL: photoURL || null,
        uid: documentID,
      };

      for (let i = 0; i < members.length; i++) {
        await updateDoc(doc(db, collection, members[i]?.uid), {
          [documentID + `.${infoType}`]: aboutValue?.at(1)?.groupInfo
            ? { ...groupInfoValue, about: aboutAndLink }
            : { ...groupInfoValue, linkName: aboutAndLink },
        });
      }

      setLoadingName(false);
      setChangeName(false);
    } else {
      setChangeName(false);
    }
  };

  return (
    <>
      <div className="aboutName">
        <div>
          <p>Name</p>
          {changeName ? (
            <input type="text" ref={nameText} />
          ) : (
            <p>
              { aboutValue?.at(1)?.groupInfo ? 
             (aboutValue?.at(1)?.groupInfo?.displayName || '...') : 
             (aboutValue?.at(1)?.channelInfo?.displayName || '...') }
            </p>
          )}
        </div>
        {isAdmin && 
        ( <div className="changeAboutBtn">
            {changeName ? (
              loadingName ? (
                <AiOutlineLoading className="loader" />
              ) : (
                <GrStatusGood
                  className="icoN"
                  onClick={() => nameChangeHandler()}
                />
              )
            ) : (
              <FaPencil className="icoN" 
              onClick={() => setChangeName(true)} 
              />
            )}
          </div>
        )}
      </div>
      <div className="aboutMembers">
        <div>
          <p>Members</p>
          <p>
            {existingMembers ? existingMembers?.length : '...'}
          </p>
        </div>
        {toggleMemberListVal ? (
          <FaSortUp className="icoN" 
          onClick={() => onToggleMemberList(false)} 
          />
        ) : (
          <FaSortDown
            className="icoN"
            onClick={() => onToggleMemberList(true)}
          />
        )}
      </div>
      {toggleMemberListVal && (
        <div className="membersList">
          { aboutValue?.at(1)?.members.map((member) => (
            <AboutMembers 
            documentId={documentID}
            member={member} 
            existingMembers={existingMembers} 
            isAdmin={isAdmin} 
            isGroup={aboutValue?.[1]?.groupInfo}
            key={member?.uid}/>
          ))}
        </div>
      )}
      <div className="aboutLinkName">
        <div>
          <p>{aboutValue?.at(1)?.groupInfo ? 'About' : 'Linkname'}</p>
          {changeLinkName ? (
            <input type="text" ref={linkAndAboutText} />
          ) : (
            <p>
             { aboutValue?.at(1)?.groupInfo ? 
             (aboutValue?.at(1)?.groupInfo?.about || '...') : 
             (aboutValue?.at(1)?.channelInfo?.linkName || '...')}
            </p>
          )}
        </div>
        {isAdmin && 
          ( <div className="changeAboutBtn">
            {changeLinkName ? (
              loadingLinkName ? (
                <AiOutlineLoading className="loader" />
              ) : (
                <GrStatusGood
                  className="icoN"
                  onClick={() => linkAndAboutChangeHandler()}
                />
              )
            ) : (
              <FaPencil className="icoN" onClick={() => setChangeLinkName(true)} />
            )}
          </div>
        )}
      </div>
    </>
  );
}
