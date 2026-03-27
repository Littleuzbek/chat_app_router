import { useState } from "react";
import { useSelector } from "react-redux";
import defaultUser from "../../assets/defaultUser.png";

export default function Users({ chatVal, onNewMemberHandler }) {
  const [checked, setChecked] = useState(false);
  const nightMode = useSelector((state) => state.menu.nightMode);
  return (
    <div
      className={
        nightMode
          ? `newGroupUserNight ${checked && "checkedNight"}`
          : `newGroupUser ${checked && "checked"}`
      }
      key={chatVal?.[0]}
      onClick={() => {
        setChecked(!checked);
        onNewMemberHandler(chatVal, "add");
      }}
    >
      <img
        src={
          chatVal[1]?.userInfo?.photoURL
            ? chatVal[1]?.userInfo?.photoURL
            : defaultUser
        }
        alt=""
      />
      <div className="newGroupUserName">
        <p>{chatVal[1]?.userInfo?.displayName}</p>
        <p>Online</p>
      </div>
    </div>
  );
}
