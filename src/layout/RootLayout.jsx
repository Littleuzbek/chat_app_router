import { Outlet } from "react-router";
import ListSection from "../components/listSection/ListSection";
import classes from "./RootLayout.module.css";
import { Suspense, lazy } from "react";
import { useSelector } from "react-redux";
import Condition from "../ui/Condition";
import Menu from "../components/menu/Menu"
const About = lazy( () => import("../ui/about/About"));
const DoubleDeleteMessage = lazy( () => import("../ui/doubleDelete/DoubleDeleteMessage"));
const DoubleDeleteChat = lazy( () => import("../ui/doubleDelete/DoubleDeleteChat"));
const ForwardList = lazy( () => import("../ui/ForwardList"));
const ViewContent = lazy( () => import("../components/chatSection/ContentComponents/ViewContent"));
const NewGroup = lazy( () => import("../components/menu/NewGroup"));
const NewChannel = lazy( () => import("../components/menu/NewChannel"));
const AddMembers = lazy(() => import("../ui/addMembers/AddMembers"));

export default function RootLayout() {
  const menu = useSelector( state => state.ui.menu);
  const about = useSelector( state => state.ui.about);
  const doubleDeleteMessage = useSelector( state => state.ui.doubleDeleteMessage);
  const doubleDeleteChat = useSelector( state => state.ui.doubleDeleteChat);
  const condition = useSelector( state => state.ui.condition);
  const forwardList = useSelector( state => state.ui.forwardList);
  const viewContent = useSelector( state => state.ui.viewContent);
  const newGroup = useSelector( state => state.menu.newGroup);
  const newChannel = useSelector( state => state.menu.newChannel);
  const addMembers = useSelector( state => state.ui.addMembers);
  return (
    <div className={classes.mainPage}>
      {menu && <Suspense fallback={'...'}><Menu /></Suspense>}
      {about && <Suspense fallback={'...'}><About /></Suspense>}
      {doubleDeleteMessage && <Suspense fallback={'...'}><DoubleDeleteMessage /></Suspense>}
      {doubleDeleteChat && <Suspense fallback={'...'}><DoubleDeleteChat /></Suspense>}
      {condition && <Suspense fallback={'...'}><Condition /></Suspense>}
      {forwardList && <Suspense fallback={'...'}><ForwardList /></Suspense>}
      {viewContent && <Suspense fallback={'...'}><ViewContent /></Suspense>}
      {newGroup && <Suspense fallback={'...'}><NewGroup /></Suspense>}
      {newChannel && <Suspense fallback={'...'}><NewChannel /></Suspense>}
      {addMembers && <Suspense fallback={"..."}><AddMembers /></Suspense>}
      <ListSection />
      <div className={classes.chatSection}>
          <Outlet />
      </div>
    </div>
  );
}
