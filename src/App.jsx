import {
  Route,
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements,
} from "react-router";
import './App.css'
// components
import RootLayout from "./layout/RootLayout";
import ChatSectionLayout from "./layout/ChatSectionLayout";
import Auth from './auth/Auth'
import Loader from './ui/Loader'
import Error from "./Error"
// chatSection, props : params loader
import ChatSection, { ChatInfoLoader } from "./components/chatSection/ChatSection";
// auth functions
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
// state function
import { useDispatch, useSelector } from "react-redux";
import { authActions } from "./store/authSlice";
import { uiActions } from "./store/uiSlice";

function App() {
  
  const loader = useSelector((state) => state.ui.loader);
  const userAuthorized = useSelector((state) => state.auth.authorized);
  // const condition = useSelector((state) => state.ui.condition);
  const dispatch = useDispatch();
  
  
  onAuthStateChanged(auth, (user) => {
    if (user) {
      dispatch(authActions.userAuthorized(true));
    } else {
      dispatch(authActions.userAuthorized(false));
    }
    if(loader){
      dispatch(uiActions.setLoader(false));
    }
  });
  
  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/" element={<RootLayout  />} >
        <Route path=":userId" element={<ChatSectionLayout />}  >
          <Route path=":chatId" element={<ChatSection />} loader={ChatInfoLoader} errorElement={<Error />}/>
        </Route>
      </Route>
    ), 
    {future: {
      v7_fetcherPersist: true,
      v7_normalizeFormMethod: true,
      v7_partialHydration: true,
      v7_skipActionErrorRevalidation: true,
      v7_relativeSplatPath: true
    },
  }
  );

  return(
    <div className={userAuthorized? 'app' : 'authentication'}>
    {loader? 
      <Loader /> 
    : 
    userAuthorized? <RouterProvider router={router} future={{v7_startTransition: true}} /> : <Auth />}
  </div> )
}

export default App;
