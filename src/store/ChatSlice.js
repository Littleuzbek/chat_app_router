import { createSlice } from "@reduxjs/toolkit";
import { auth } from "../firebase";

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    chatInfo: false,
    chatType: "",
    forwardMessage: false,
    viewContentValue: "",
    videoChangedProgress: 0,
    contentType: "",
    searchResult: false,
    messages: [],
    deleteValue: false,
  },
  reducers: {
    setChatInfo(state, action){
      state.chatInfo = action.payload;
    },
    changeUser(state, action) {
      try {
        const newUser = action.payload;

        state.user = newUser;
        if (newUser !== false) {
          state.chatId =
            auth.currentUser.uid > newUser.value.uid
              ? auth.currentUser.uid + newUser.value.uid
              : newUser.value.uid + auth.currentUser.uid;
        }else{
          state.chatId = false;
        }
      } catch (err) {
        console.log(err);
      }
    },
    setForwardMessage(state, action) {
      state.forwardMessage = action.payload;
    },
    setViewContentValue(state, action) {
      state.viewContentValue = action.payload;
    },
    setChangedProgress(state, action) {
      state.mediaProgress = action.payload;
    },
    setContentType(state, action) {
      state.contentType = action.payload;
    },
    setSearchResult(state, action) {
      state.searchResult = action.payload;
    },
    setMessages(state, action) {
      state.messages = action.payload;
    },
    setDeleteValue(state, action) {
      state.deleteValue = action.payload;
    },
    setSelected(state,action){
      state.selected = action.payload
    },
  },
});

export const chatActions = chatSlice.actions;

export default chatSlice;
